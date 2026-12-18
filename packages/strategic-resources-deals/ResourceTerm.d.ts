import Player from '@civ-clone/core-player/Player';
import Resource from '@civ-clone/core-resource/Resource';
import Term from '@civ-clone/core-deal/Term';
/** An amount of a resource, lent for as long as the agreement it leaves runs. */
export declare class ResourceTerm extends Term {
  private _amount;
  private _resource;
  constructor(
    from: Player,
    to: Player,
    ResourceType: typeof Resource,
    amount: number
  );
  amount(): number;
  /** One resource goes on a deal once from each player, however much of it. */
  isSameAs(other: Term): boolean;
  resource(): typeof Resource;
  runs(): boolean;
}
export default ResourceTerm;
