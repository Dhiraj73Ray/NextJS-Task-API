// Example function in frontend
async function generateTaskFromAPI(promptText) {
  const res = await fetch("/api/generate-task", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ prompt: promptText }),
  });

  if (!res.ok) {
    throw new Error("API request failed");
  }

  const data = await res.json();
  console.log(data); // { tasks: [...], prompt: "..." }
  return data.tasks;
}

// Usage
generateTaskFromAPI("Generate 5 random funny tasks")
  .then(tasks => console.log(tasks))
  .catch(err => console.error(err));
