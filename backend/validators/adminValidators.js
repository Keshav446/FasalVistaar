const { z } = require("zod");

const paging = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(80).optional(),
};

const messageListQuery = z.object({
  ...paging,
  status: z.enum(["pending", "in-progress", "resolved"]).optional(),
  subject: z.enum(["Product Verification", "Agriculture Guidance", "Technical Issue", "Other"]).optional(),
});

const messageUpdateBody = z
  .object({
    status: z.enum(["pending", "in-progress", "resolved"]).optional(),
    adminNote: z.string().trim().max(500).optional(),
  })
  .refine((data) => data.status !== undefined || data.adminNote !== undefined, {
    message: "Provide a status or a note",
  });

const shopListQuery = z.object({
  ...paging,
  verified: z.enum(["true", "false"]).optional(),
});

const verifyBody = z.object({
  verified: z.boolean(),
});

const productListQuery = z.object({
  ...paging,
  category: z.enum(["Fertilizer", "Irrigation", "Seeds"]).optional(),
});

const userListQuery = z.object({
  ...paging,
  role: z.enum(["farmer", "seller", "admin"]).optional(),
});

module.exports = {
  messageListQuery,
  messageUpdateBody,
  shopListQuery,
  verifyBody,
  productListQuery,
  userListQuery,
};
