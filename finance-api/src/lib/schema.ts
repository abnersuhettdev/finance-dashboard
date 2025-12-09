type SchemaDefinition<T extends Record<string, any>> = {
  [K in keyof T]: {
    type: "string" | "number" | "boolean" | "array" | "object";
    required?: boolean;
    enum?: T[K][];
    minLength?: number;
    maxLength?: number;
    minimum?: number;
    maximum?: number;
  };
};

type InferBody<T extends SchemaDefinition<any>> = {
  [K in keyof T]: T[K]["required"] extends true
    ? T[K]["type"] extends "string"
      ? string
      : T[K]["type"] extends "number"
      ? number
      : T[K]["type"] extends "boolean"
      ? boolean
      : T[K]["type"] extends "array"
      ? any[]
      : T[K]["type"] extends "object"
      ? object
      : never
    : T[K]["type"] extends "string"
    ? string | undefined
    : T[K]["type"] extends "number"
    ? number | undefined
    : T[K]["type"] extends "boolean"
    ? boolean | undefined
    : T[K]["type"] extends "array"
    ? any[] | undefined
    : T[K]["type"] extends "object"
    ? object | undefined
    : never;
};

export function createSchema<T extends SchemaDefinition<any>>(definition: T) {
  const properties: Record<string, any> = {};
  const required: string[] = [];

  for (const key in definition) {
    const field = definition[key];
    const property: Record<string, any> = { type: field.type };

    if (field.enum) {
      property.enum = field.enum;
    }
    if (field.minLength !== undefined) {
      property.minLength = field.minLength;
    }
    if (field.maxLength !== undefined) {
      property.maxLength = field.maxLength;
    }
    if (field.minimum !== undefined) {
      property.minimum = field.minimum;
    }
    if (field.maximum !== undefined) {
      property.maximum = field.maximum;
    }

    properties[key] = property;

    if (field.required) {
      required.push(key);
    }
  }

  return {
    schema: {
      body: {
        type: "object",
        properties,
        required: required.length ? required : undefined,
      },
    },
    // Retorna o tipo inferido do body para usar na tipagem.
    type: null as unknown as InferBody<T>,
  };
}
