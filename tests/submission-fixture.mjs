// Only replace the framework and database boundaries. The actions, queries,
// permission checks and validation all run as they do in the application.
export const db = {};
export function reset() {
  db.settings = { id: 1, hidden: [], updated_at: "2026-01-01T00:00:00Z", submission_form: null };
  db.user = { app_metadata: { role: "owner" } };
  db.error = null;
  db.submissions = [];
  db.revalidated = [];
  db.reportQueries = [];
  db.beforeInsert = null;
  db.rpcError = null;
}

export const cache = (fn) => fn;
export const connection = async () => {};
export const revalidatePath = (path) => db.revalidated.push(path);

export function createClient() {
  return {
    auth: { getUser: async () => ({ data: { user: db.user } }) },
    from(table) {
      if (table !== "submissions") throw new Error(`Unexpected table ${table}`);
      return {
        select(columns) {
          const fields = columns.split(",").map((s) => s.trim());
          db.reportQueries.push(fields);
          return {
            eq(_, id) {
              return {
                async maybeSingle() {
                  if (!("submission_form" in db.settings) && fields.includes("category_answers")) {
                    return { error: { code: "42703", message: "column category_answers does not exist" } };
                  }
                  const row = db.submissions.find((item) => item.id === id);
                  return { data: row && Object.fromEntries(fields.map((field) => [field, row[field]])) };
                },
              };
            },
          };
        },
      };
    },
  };
}

export function createAdminClient() {
  return {
    async rpc(name, { expected_version, submission }) {
      if (name !== "insert_submission_if_current") throw new Error(`Unexpected RPC ${name}`);
      await db.beforeInsert?.();
      if (db.rpcError) return { error: db.rpcError };
      if (!db.settings || db.settings.updated_at !== expected_version) return { data: false };
      db.submissions.push(structuredClone(submission));
      return { data: true };
    },
    from(table) {
      if (table === "submissions") {
        return {
          async insert(row) {
            db.submissions.push(structuredClone(row));
            return { error: null };
          },
        };
      }
      if (table !== "site_settings") throw new Error(`Unexpected table ${table}`);

      let patch, initial, columns;
      const filters = {};
      return {
        select(value) { columns = value; return this; },
        insert(row) { initial = row; return this; },
        eq(key, value) { filters[key] = value; return this; },
        update(row) { patch = row; return this; },
        async maybeSingle() {
          if (db.error) return { error: db.error };
          if (initial) {
            if (db.settings) return { error: { code: "23505" } };
            db.settings = { submission_form: null, ...structuredClone(initial) };
          }
          if (!db.settings) return { data: null };
          if (columns.includes("submission_form") && !("submission_form" in db.settings)) {
            return { error: { code: "42703", message: "column site_settings.submission_form does not exist" } };
          }
          if (Object.entries(filters).some(([key, value]) => db.settings[key] !== value)) {
            return { data: null };
          }
          if (patch) Object.assign(db.settings, structuredClone(patch));
          return { data: structuredClone(db.settings) };
        },
      };
    },
  };
}
