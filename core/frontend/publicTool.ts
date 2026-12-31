import { useEffect } from 'react';

type Registry = { registerTool?: (tool: object, options: { signal: AbortSignal }) => Promise<void> | void };
type Field = { type: 'string' | 'integer' | 'number'; description: string; enum?: readonly string[]; minimum?: number; maximum?: number; maxLength?: number };
type Options = {
  name: string;
  description: string;
  fields: Record<string, Field>;
  required?: string[];
  execute: (args: Record<string, unknown>, signal: AbortSignal) => object | Promise<object>;
};

// Keep registration local to the page and cancel any pending public lookup on navigation.
export function usePublicTool(tool: Options | null) {
  useEffect(() => {
    if (!tool) return;
    const controller = new AbortController();
    const { signal } = controller;
    const { name, description, fields, required = [] } = tool;
    const inputSchema = { type: 'object', additionalProperties: false, properties: fields, required };
    const outputSchema = { type: 'object', properties: { result: { type: 'object' } }, required: ['result'] };
    const annotations = { readOnlyHint: true };
    const execute = async (args: Record<string, unknown> = {}) => {
      signal.throwIfAborted();
      if (!args || typeof args !== 'object' || Array.isArray(args) || required.some(key => !Object.hasOwn(args, key)))
        throw new TypeError('Missing required tool input');
      for (const [key, value] of Object.entries(args)) {
        const field = fields[key];
        if (!Object.hasOwn(fields, key) || !field || (field.type === 'string'
          ? typeof value !== 'string' || !value.trim() || value.length > (field.maxLength ?? 100) || (field.enum && !field.enum.includes(value))
          : typeof value !== 'number' || !Number.isFinite(value) || (field.type === 'integer' && !Number.isInteger(value))
            || value < (field.minimum ?? 0) || value > (field.maximum ?? 1000)))
          throw new TypeError('Unsupported tool input');
      }
      const result = await tool.execute(args, signal);
      signal.throwIfAborted();
      return { result };
    };
    async function register() {
      const manager = (window as Window & { toolManager?: Registry }).toolManager;
      const context = (document as Document & { modelContext?: Registry }).modelContext;
      if (manager?.registerTool) {
        const naturalLanguageProperties = { description, inputSchema, outputSchema };
        await manager.registerTool({ name, naturalLanguageProperties, annotations, execute }, { signal });
      } else {
        await context?.registerTool?.({ name, description, inputSchema, annotations, execute }, { signal });
      }
    }
    void register().catch(() => { /* Optional browser capability. */ });
    return () => controller.abort();
  }, [tool]);
}
