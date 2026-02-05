import http from "node:http";
import { read, write } from "./helpers/index.js";

const server = http.createServer(async (req, res) => {
  const { method, url } = req;

  if (method === "GET" && req.url === "/fruits") {
    const fruits = await read("fruits");
    res.writeHead(200, { "Content-Type": "application/json" });
    return res.end(JSON.stringify(fruits));
  }

  if (req.method === "POST" && req.url === "/fruits") {
    let body = "";

    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      const fruits = await read("fruits");
      const { name } = JSON.parse(body);

      const newFruit = {
        id: fruits.length ? fruits.at(-1).id + 1 : 1,
        name,
      };

      fruits.push(newFruit);
      await write("fruits", fruits);

      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify(newFruit));
    });
  }

  if (req.method === "PUT" && req.url.startsWith("/fruits/")) {
    const id = Number(url.split("/")[2]);
    let body = "";

    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      const fruits = await read("fruits");
      const fruit = fruits.find((f) => f.id === id);

      if (!fruit) {
        res.writeHead(404);
        return res.end("Fruit not found");
      }

      const { name } = JSON.parse(body);
      fruit.name = name;

      await write("fruits", fruits);

      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(fruit));
    });
  }

  if (req.method === "DELETE" && req.url.startsWith("/fruits/")) {
    const id = Number(url.split("/")[2]);
    const fruits = await read("fruits");

    const index = fruits.findIndex((f) => f.id === id);
    if (index === -1) {
      res.writeHead(404);
      return res.end("Fruit not found");
    }

    const deleted = fruits.splice(index, 1);
    await write("fruits", fruits);

    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify(deleted[0]));
  }
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
