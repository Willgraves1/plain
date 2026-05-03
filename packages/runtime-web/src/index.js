export const Plain = {
  state: new Map(),

  show(message) {
    alert(message);
  },

  set(key, value) {
    this.state.set(key, value);
    window.dispatchEvent(new CustomEvent("plain:state", { detail: { key, value } }));
  },

  get(key) {
    return this.state.get(key);
  },

  form(event) {
    event.preventDefault();
    return Object.fromEntries(new FormData(event.target).entries());
  }
};

if (typeof window !== "undefined") {
  window.Plain = Plain;
}
