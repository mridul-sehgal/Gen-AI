export const bugSchema = {
  type: "object",
  
  properties: {
    title: {
      type: "string",
    },
    severity: {
      type: "string",
      enum: ["Low", "Medium", "High", "Critical"],
    },
    module: {
      type: "string",
    },

    summary: {
      type: "string",
    },
  },

  required: ["title", "severity", "module", "summary"],

  additionalProperties: false,
};
