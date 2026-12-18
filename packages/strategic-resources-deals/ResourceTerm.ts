import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import Term from '@civ-clone/core-deal/Term';

/** An amount of a resource, lent for as long as the agreement it leaves runs. */
export class ResourceTerm extends Term {
  private _amount: number;
  private _resource: typeof Resource;

  constructor(
    from: Player,
    to: Player,
    ResourceType: typeof Resource,
    amount: number
  ) {
    super(from, to);

    this._amount = amount;
    this._resource = ResourceType;

    this.addKey('amount', 'resource');
  }

  amount(): number {
    return this._amount;
  }

  /** One resource goes on a deal once from each player, however much of it. */
  isSameAs(other: Term): boolean {
    return (
      super.isSameAs(other) &&
      (other as ResourceTerm).resource() === this._resource
    );
  }

  resource(): typeof Resource {
    return this._resource;
  }

  runs(): boolean {
    return true;
  }
}

export default ResourceTerm;
