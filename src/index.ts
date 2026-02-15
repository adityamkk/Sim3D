// Barnes-Hut Algorithm
// Input: N bodies, aggregator function, MAC value (double val)
// Output: N computed values for each body
import {Vector, Vector2, Vector3} from './vector'
import {SDTree} from './sdtree'

class BHBody {
    constructor(private pos: Vector) {}
};

const tree = new SDTree([
    new Vector2(1, 1), 
    new Vector2(2, 3), 
    new Vector2(-1, 1), 
    new Vector2(-1, -1), 
    new Vector2(-5, -1), 
    new Vector2(1, -1)
]);
tree.build();
console.log(tree.toString());

console.log("Hello World!");