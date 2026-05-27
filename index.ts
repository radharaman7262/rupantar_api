import Injector from "./src/app/injector";

const injector = new Injector();
injector.run((port) =>
  console.log(`Server started and running on port ${port}.`)
);

// hello
