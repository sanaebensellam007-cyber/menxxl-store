import "server-only";
import { randomBytes, randomInt } from "node:crypto";

export const newToken = (bytes = 24) => randomBytes(bytes).toString("base64url");
export const newOrderNumber = () => `UF-${randomInt(100000, 1000000)}`;
