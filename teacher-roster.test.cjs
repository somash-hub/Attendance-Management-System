const assert = require("node:assert/strict");
const { afterEach, test } = require("node:test");

require("./shared/supabase-store.js");

afterEach(() => {
  delete globalThis.AttendIQDb;
});

test("teacher attendance roster contains only active students matching the selected offering", async () => {
  const queries = [];
  const offering = {
    id: "offering-1",
    subjects: { program: "BSc CSIT", semester: 2 },
  };
  const students = [
    { id: "student-1", name: "Anjal", roll: "2081CSIT001", program: "BSc CSIT", semester: 2, active: true },
    { id: "student-2", name: "Akash", roll: "2081BCA001", program: "BCA", semester: 2, active: true },
    { id: "student-3", name: "Sisan", roll: "2081CSIT003", program: "BSc CSIT", semester: 3, active: true },
    { id: "student-4", name: "Binam", roll: "2081CSIT004", program: "BSc CSIT", semester: 2, active: false },
  ];

  globalThis.AttendIQDb = {
    auth: {
      getUser: async () => ({ data: { user: { id: "teacher-1" } }, error: null }),
    },
    from(table) {
      const query = { table, filters: [] };
      queries.push(query);
      const builder = {
        select(columns) {
          query.columns = columns;
          return this;
        },
        eq(column, value) {
          query.filters.push([column, value]);
          return this;
        },
        order() {
          return this;
        },
        single() {
          return Promise.resolve({
            data: { id: "teacher-1", name: "Teacher", email: "teacher@example.com", role: "teacher" },
            error: null,
          });
        },
        then(resolve, reject) {
          let data = [];
          if (table === "course_offerings") data = [offering];
          if (table === "students") {
            data = students.filter((student) =>
              query.filters.every(([column, value]) => student[column] === value),
            );
          }
          return Promise.resolve({ data, error: null }).then(resolve, reject);
        },
      };
      return builder;
    },
  };

  const result = await globalThis.AttendIQSupabase.getTeacherStudents("offering-1");

  assert.equal(result.ok, true);
  assert.deepEqual(result.data.map((student) => student.id), ["student-1"]);
  const studentQuery = queries.find((query) => query.table === "students");
  assert.ok(studentQuery);
  assert.ok(studentQuery.filters.some(([column, value]) => column === "active" && value === true));
  assert.ok(studentQuery.filters.some(([column, value]) => column === "program" && value === "BSc CSIT"));
  assert.ok(studentQuery.filters.some(([column, value]) => column === "semester" && value === 2));
});
