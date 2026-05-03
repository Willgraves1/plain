export function Program(body = []) {
  return { kind: "Program", body };
}

export function Statement(name, args = [], children = [], loc = null) {
  return { kind: "Statement", name, args, children, loc };
}

export function Arg(type, value, loc = null) {
  return { kind: "Arg", type, value, loc };
}
