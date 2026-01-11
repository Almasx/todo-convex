"use client";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useMutation, useQuery } from "convex/react";

export default function Home() {
  const todos = useQuery(api.todos.getTodos);
  const createTodo = useMutation(api.todos.createTodo).withOptimisticUpdate(
    (localStore, args) => {
      const { title } = args;
      const todos = localStore.getQuery(api.todos.getTodos, {});
      if (!todos) return;

      localStore.setQuery(api.todos.getTodos, {}, [
        ...todos,
        {
          _id: crypto.randomUUID() as Id<"todos">,
          // eslint-disable-next-line react-hooks/purity
          _creationTime: Date.now(),
          title,
          completed: false,
        },
      ]);
    },
  );

  const updateTodo = useMutation(api.todos.updateTodo).withOptimisticUpdate(
    (localStore, args) => {
      const { id, completed } = args;
      const todos = localStore.getQuery(api.todos.getTodos, {});
      if (!todos) return;
      localStore.setQuery(
        api.todos.getTodos,
        {},
        todos.map((todo) => (todo._id === id ? { ...todo, completed } : todo)),
      );
    },
  );

  const handleCreateTodo = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const title = formData.get("title") as string;
    if (!title) return;
    void createTodo({ title });
  };

  const handleToggleTodo = async (id: Id<"todos">, completed: boolean) => {
    await updateTodo({ id, completed });
  };

  return (
    <div className="max-w-sm mx-auto p-24">
      <h1>Todos</h1>
      <ul>
        {todos?.map((todo) => (
          <li key={todo._id} className="relative">
            <input
              type="checkbox"
              className="mr-2 cursor-pointer after:content-[''] after:z-10 after:absolute after:inset-0 "
              checked={todo.completed}
              onChange={() => handleToggleTodo(todo._id, !todo.completed)}
            />
            <span>{todo.title}</span>
          </li>
        ))}
      </ul>

      <br />
      <form onSubmit={handleCreateTodo} className="flex flex-col gap-2">
        <input
          type="text"
          name="title"
          className="border border-gray-300 rounded-md p-2"
        />
        <button type="submit" className="bg-blue-500 text-white rounded-md p-2">
          Create Todo
        </button>
      </form>
    </div>
  );
}
