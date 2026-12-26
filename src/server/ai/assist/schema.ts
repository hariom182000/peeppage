const string = { type: 'string' }

const object = (properties: Record<string, object>) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
})

const array = (items: object) => ({ type: 'array', items })

export const ASSIST_SCHEMA = {
  name: 'reading_assist',
  schema: object({
    definitions: array(object({ term: string, meaning: string })),
    connections: array(object({ quote: string, page: { type: 'integer' }, text: string })),
  }),
}
