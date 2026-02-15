// 2^N Spatial Decomposition Tree
import { Vector } from './vector'

class BoundingBox {
    constructor(public bounds: [number, number][]) {}

    static fromVector(v: Vector) : BoundingBox {
        const b: [number, number][] = [];
        for(let i = 0; i < v.dim(); i++) {
            const val = v.get(i) as number;
            b.push([val, val]);
        }
        return new BoundingBox(b);
    }
    
    unionVector(pt: Vector) : BoundingBox | undefined {
        if (pt.dim() != this.bounds.length) {
            return undefined;
        }
        for(let d: number = 0; d < pt.dim(); d++) {
            if (pt.get(d) as number < (this.bounds[d] as [number, number])[0]) {
                (this.bounds[d] as [number, number])[0] = pt.get(d) as number;
            }
            if (pt.get(d) as number > (this.bounds[d] as [number, number])[1]) {
                (this.bounds[d] as [number, number])[1] = pt.get(d) as number;
            }
        }
        return this;
    }

    union(bb: BoundingBox) : BoundingBox | null {
        if (bb.bounds.length != this.bounds.length) {
            return null;
        }
        let ubounds: [number, number][] = [];
        for(let i = 0; i < this.bounds.length; i++) {
            const lowerBound = Math.min((bb.bounds[i] as [number, number])[0], (this.bounds[i] as [number, number])[0]);
            const upperBound = Math.max((bb.bounds[i] as [number, number])[1], (this.bounds[i] as [number, number])[1]);
            ubounds.push([lowerBound, upperBound]);
        }
        return new BoundingBox(ubounds);
    }

    getCenter() : Vector {
        let midpoint: number[] = [];
        for(const bound of this.bounds) {
            midpoint.push((bound[0] as number + bound[1] as number)/2);
        }
        return new Vector(midpoint);
    }

    toString() : string {
        return JSON.stringify(this.bounds);
    }
};

class SDNode {
    bb: BoundingBox;
    indices: number[];
    children: number[]; // Indices of SDNodes in the nodes list
    constructor(indices: number[], children: number[], bb: BoundingBox) {
        this.bb = bb;
        this.indices = indices;
        this.children = children;
    }
};

export class SDTree {
    dim: number;
    points: Vector[];
    nodes: SDNode[];
    root: number;
    constructor(points: Vector[]) {
        this.points = points;
        const d = this.verifyVectors();
        if (d === undefined) {
            throw new Error("Vectors are not of consistent dimension");
        }
        this.dim = d;
        this.nodes = [];
        this.root = -1;
    }

    verifyVectors() : number | undefined {
        if (this.points.length <= 0) {
            return undefined;
        }
        const dim: number = this.points[0]?.dim() as number;
        if (this.points.reduce((acc, curr) => acc *= (curr?.dim() as number) == dim ? 1 : 0, 1) != 0) {
            return dim;
        }
        return undefined;
    }

    build() : void {
        this.root = this.buildTree(Array.from({ length: this.points.length }, (_, i) => i), 20) as number;
    }

    toString() : string {
        let s: string = "POINTS: [\n";
        for (const pt of this.points) {
            s = s + "\t" + pt.toString() + ",\n";
        }
        s = s + "]\n";
        s = s + "TREE:\n";
        s = s + this.stringifySDNode(this.root, 0);
        return s;
    }

    stringifySDNode(nodenum: number, tabDepth: number) : string {
        if (nodenum < 0 || nodenum >= this.nodes.length) { return "NODE NOT AVAILABLE\n"; }
        // String the current node
        let s: string = "";
        s = s + "\t".repeat(tabDepth) + this.nodes[nodenum]?.bb?.toString() + "\n";
        for (const child of this.nodes[nodenum]?.children as number[]) {
            s = s + "\t".repeat(tabDepth + 1) + this.stringifySDNode(child, tabDepth + 1);
        }
        return s;
    }

    /**
     * Builds the SDTree given an array of points, returns the index of the root of the tree in the nodes list
     */
    buildTree(arr: number[], maxDepth: number) : number | undefined {
        if (maxDepth === 0) {
            console.log("MAX DEPTH REACHED");
            return undefined;
        }
        if (arr.length === 0) {
            return undefined;
        }
        if (arr.length === 1) {
            // Add this to the nodes array and get the index
            this.nodes.push(new SDNode([arr[0] as number], [], BoundingBox.fromVector(this.points[arr[0] as number] as Vector)));
            return this.nodes.length - 1;
        }

        // Build a bounding box for this set of points
        let arrBB: BoundingBox = BoundingBox.fromVector(this.points[arr[0] as number] as Vector);
        for(const val of arr) {
            arrBB.unionVector(this.points[val as number] as Vector);
        }
        // Get center of bounding box for partitioning
        let center: Vector = arrBB.getCenter();

        const partition = (arr: number[], predicate: (v: number) => boolean) => {
            const leftArr: number[] = [];
            const rightArr: number[] = [];
            for (const item of arr) {
                if (predicate(item)) {
                    leftArr.push(item);
                } else {
                    rightArr.push(item);
                }
            }
            return [leftArr, rightArr];
        }

        let p: number[][] = [arr];
        for (let i = 0; i < this.dim; i++) {
            const numJobs = p.length;
            for (let j = 0; j < numJobs; j++) {
                const job: number[] = p.shift() as number[];
                p = [...p, ...partition(job, (v: number) => { 
                    return (this.points[v as number] as Vector).get(i) as number < (center.get(i) as number);
                })];
            }
        }

        // p contains the partitions of the points, we make these as children of the current node of the tree
        const children: number[] = [];
        for (const part of p) {
            const childOut: number | undefined = this.buildTree(part, maxDepth - 1);
            if (childOut != undefined) {
                children.push(childOut);
            }
        }
        this.nodes.push(new SDNode(arr, children, arrBB));
        return this.nodes.length - 1;
    }
};