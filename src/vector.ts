// Vectors

export class Vector {
    constructor(private v: number[]) {}
    get(d: number) : number | undefined {
        return d < this.v.length ? this.v[d] : undefined;
    }
    set(d: number, val: number) : void {
        if (d < this.v.length) { this.v[d] = val; }
    }
    add(d: number, val: number) : void {
        if (d < this.v.length) { this.v[d] = (this.v[d] === undefined ? 0 : this.v[d]) + val; }
    }
    dim() : number {
        return this.v.length;
    }
    // Euclidean Norm
    norm_l2() : number {
        return Math.sqrt(this.v.reduce((acc, curr) => acc + curr, 0));
    }
    toString() : string {
        let s: string = "<";
        for (let i = 0; i < this.dim(); i++) {
            if (i != this.dim() - 1) {
                s = s + this.get(i) + ", ";
            } else {
                s = s + this.get(i) + ">";
            }
        }
        return s;
    }
}


export class Vector2 extends Vector {
    constructor(x: number, y: number) {
        super([x, y]);
    }
}

export class Vector3 extends Vector {
    constructor(x: number, y: number, z: number) {
        super([x, y, z]);
    }
}