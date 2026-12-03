/**
 * Abstract AI Provider contract (Liskov Substitution & Dependency Inversion).
 * All concrete AI providers must implement `generate(task, payload)`.
 */
class BaseAIProvider {
  async generate(_task, _payload) {
    throw new Error(`${this.constructor.name}.generate(task, payload) must be implemented`);
  }
}

module.exports = BaseAIProvider;
