"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResourceTerm = void 0;
const Term_1 = __importDefault(require("@civ-clone/core-deal/Term"));
/** An amount of a resource, lent for as long as the agreement it leaves runs. */
class ResourceTerm extends Term_1.default {
    constructor(from, to, ResourceType, amount) {
        super(from, to);
        this._amount = amount;
        this._resource = ResourceType;
        this.addKey('amount', 'resource');
    }
    amount() {
        return this._amount;
    }
    /** One resource goes on a deal once from each player, however much of it. */
    isSameAs(other) {
        return (super.isSameAs(other) &&
            other.resource() === this._resource);
    }
    resource() {
        return this._resource;
    }
    runs() {
        return true;
    }
}
exports.ResourceTerm = ResourceTerm;
exports.default = ResourceTerm;
//# sourceMappingURL=ResourceTerm.js.map