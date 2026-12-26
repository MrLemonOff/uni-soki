export class NeedInput {}

export class Halt {
  constructor(code) {
    this.code = code;
  }
}

export class Fault {
  constructor(type, message, line, hint) {
    this.type = type;
    this.message = message;
    this.line = line;
    this.hint = hint;
  }
}
