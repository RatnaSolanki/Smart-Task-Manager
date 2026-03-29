/**
 * Convert an array of task objects to CSV string
 */
const tasksToCSV = (tasks) => {
  if (!tasks.length) return "";
  const headers = ["id", "title", "status", "priority", "dueDate", "createdAt"];
  const rows = tasks.map((t) =>
    headers.map((h) => `"${(t[h] ?? "").toString().replace(/"/g, '""')}"`).join(",")
  );
  return [headers.join(","), ...rows].join("\n");
};

module.exports = { tasksToCSV };