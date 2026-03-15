import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname2 = dirname(fileURLToPath(import.meta.url));

const { createMock } = vi.hoisted(() => {
  const createMock = vi.fn();
  return { createMock };
});

vi.mock("@anthropic-ai/sdk", () => {
  return {
    default: class Anthropic {
      messages = { create: createMock };
    },
  };
});

import { handleGenerateDocs } from "../src/tools/generate-docs.js";
import type { GenerateDocsOutput } from "../src/types/index.js";

function loadFixture(name: string): string {
  return readFileSync(join(__dirname2, "fixtures", name), "utf-8");
}

function mockResponse(output: GenerateDocsOutput) {
  createMock.mockResolvedValueOnce({
    content: [{ type: "text", text: JSON.stringify(output) }],
  });
}

describe("generate_docs", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("generates docs for Express API", async () => {
    const fixture = loadFixture("express_api.ts");
    const expected: GenerateDocsOutput = {
      documentation: "## GET /users\n\nRetrieves a paginated list of users.\n\n**Query Parameters:**\n- `limit` (number, optional): Maximum number of users to return. Defaults to 50.\n- `offset` (number, optional): Number of users to skip. Defaults to 0.\n\n**Response:** `200 OK` — Array of User objects\n**Error:** `500 Internal Server Error`\n\n---\n\n## POST /users\n\nCreates a new user account.\n\n**Request Body:**\n- `name` (string, required): The user's display name.\n- `email` (string, required): Must be a valid email address containing '@'.\n\n**Response:** `201 Created` — The created User object\n**Errors:**\n- `400 Bad Request` — Missing name or email, or invalid email format\n- `409 Conflict` — Email already registered\n- `500 Internal Server Error`\n\n---\n\n## DELETE /users/:id\n\nDeletes a user by their unique ID.\n\n**Path Parameters:**\n- `id` (string, required): The user's unique identifier.\n\n**Response:** `204 No Content`\n**Errors:**\n- `404 Not Found` — User does not exist\n- `500 Internal Server Error`",
      format: "markdown",
      endpoints_documented: 3,
      functions_documented: 3,
      notes: "Documented 3 REST endpoints: GET /users with pagination, POST /users with validation, DELETE /users/:id with existence check.",
    };
    mockResponse(expected);

    const result = await handleGenerateDocs({
      code: fixture,
      language: "typescript",
      format: "markdown",
    });

    expect(result.endpoints_documented).toBeGreaterThanOrEqual(3);
    expect(result.functions_documented).toBeGreaterThanOrEqual(3);
    expect(result.documentation).toBeTruthy();
  });

  it("generates docs for utility functions", async () => {
    const fixture = loadFixture("utility_functions.py");
    const expected: GenerateDocsOutput = {
      documentation: "### `validate_email(email: str) -> bool`\n\nChecks whether a string is a valid email address using regex pattern matching. Raises `TypeError` if input is not a string.\n\n### `format_phone_number(phone: str, country_code: str = \"1\") -> str`\n\nFormats a phone number string into the pattern `+1 (XXX) XXX-XXXX`. Strips non-digit characters first. Accepts 10-digit or 11-digit numbers (with leading country code). Raises `ValueError` for invalid lengths.\n\n### `calculate_age(birth_date: date, reference_date: Optional[date] = None) -> int`\n\nCalculates age in years from a birth date to an optional reference date (defaults to today). Correctly handles birthdays that haven't occurred yet in the reference year. Raises `ValueError` if birth date is in the future.\n\n### `parse_csv_row(raw: str, delimiter: str = \",\", has_header: bool = False) -> list[dict[str, str]] | list[list[str]]`\n\nParses a CSV string into rows. If `has_header` is True, returns a list of dicts keyed by header names. Otherwise returns a list of lists. Returns empty list for empty input.",
      format: "markdown",
      endpoints_documented: null,
      functions_documented: 4,
      notes: "Documented 4 Python utility functions: validate_email, format_phone_number, calculate_age, parse_csv_row.",
    };
    mockResponse(expected);

    const result = await handleGenerateDocs({
      code: fixture,
      language: "python",
    });

    expect(result.functions_documented).toBeGreaterThanOrEqual(3);
    expect(result.endpoints_documented).toBeNull();
    expect(result.documentation).toBeTruthy();
  });

  it("generates docs for undocumented class", async () => {
    const fixture = loadFixture("undocumented_class.ts");
    const expected: GenerateDocsOutput = {
      documentation: "## `LRUCache<T>`\n\nA generic Least Recently Used (LRU) cache with time-based expiration.\n\n### Constructor\n\n`new LRUCache<T>(capacity?: number, defaultTTL?: number)`\n\n- `capacity` (number, default: 100): Maximum number of entries the cache can hold.\n- `defaultTTL` (number, default: 60000): Default time-to-live in milliseconds for cache entries.\n\n### Methods\n\n#### `get(key: string): T | undefined`\n\nRetrieves a value by key. Returns `undefined` if the key doesn't exist or has expired. Accessing a key moves it to the most-recently-used position.\n\n#### `set(key: string, value: T, ttl?: number): void`\n\nStores a value with an optional custom TTL. If the cache is at capacity, evicts the least recently used entry. If the key already exists, it is updated and moved to the most-recently-used position.\n\n#### `delete(key: string): boolean`\n\nRemoves an entry by key. Returns `true` if the key existed and was deleted, `false` otherwise.\n\n#### `clear(): void`\n\nRemoves all entries from the cache.\n\n#### `size: number` (getter)\n\nReturns the number of non-expired entries. Triggers eviction of all expired entries before counting.",
      format: "markdown",
      endpoints_documented: null,
      functions_documented: 5,
      notes: "Documented LRUCache class with constructor and 5 public methods: get, set, delete, clear, and size getter. The class implements LRU eviction and TTL-based expiration.",
    };
    mockResponse(expected);

    const result = await handleGenerateDocs({
      code: fixture,
      language: "typescript",
    });

    expect(result.functions_documented).toBeGreaterThanOrEqual(3);
    expect(result.documentation).toBeTruthy();
  });

  it("validates output schema structure", async () => {
    const expected: GenerateDocsOutput = {
      documentation: "### `add(a: number, b: number): number`\n\nReturns the sum of two numbers.",
      format: "markdown",
      endpoints_documented: null,
      functions_documented: 1,
      notes: "Single function documented.",
    };
    mockResponse(expected);

    const result = await handleGenerateDocs({
      code: "function add(a: number, b: number): number { return a + b; }",
      language: "typescript",
    });

    expect(result).toHaveProperty("documentation");
    expect(result).toHaveProperty("format");
    expect(result).toHaveProperty("endpoints_documented");
    expect(result).toHaveProperty("functions_documented");
    expect(result).toHaveProperty("notes");

    expect(typeof result.documentation).toBe("string");
    expect(typeof result.format).toBe("string");
    expect(typeof result.functions_documented).toBe("number");
    expect(typeof result.notes).toBe("string");
    expect(result.endpoints_documented === null || typeof result.endpoints_documented === "number").toBe(true);
  });
});
