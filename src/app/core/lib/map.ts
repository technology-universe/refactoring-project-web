export class MapLib {
    public static checkComplexPolygon(coordinates) {
        let boo = false;
        let e = createEdges(coordinates);
        e.pop();
        function createEdges(coordinates) {
            let edges = []
            for (let i = 0; i < coordinates.length; i++) {
                let edge = [];
                if (i === coordinates.length - 1) {
                    edge.push(coordinates[0]);
                    edge.push(coordinates[coordinates.length - 1]);
                    edges.push(edge);
                    edge = [];
                    break;
                }
                edge.push(coordinates[i]);
                edge.push(coordinates[i + 1]);
                edges.push(edge);
                edge = [];
            }
            return edges;
        }
        function lineIntersect(x1, y1, x2, y2, x3, y3, x4, y4) {
            let x = ((x1 * y2 - y1 * x2) * (x3 - x4) - (x1 - x2) * (x3 * y4 - y3 * x4)) / ((x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4));
            let y = ((x1 * y2 - y1 * x2) * (y3 - y4) - (y1 - y2) * (x3 * y4 - y3 * x4)) / ((x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4));
            if (isNaN(x) || isNaN(y)) {
                return false;
            } else {
                if (x1 >= x2) {
                    if (!(x2 <= x && x <= x1)) { return false; }
                } else {
                    if (!(x1 <= x && x <= x2)) { return false; }
                }
                if (y1 >= y2) {
                    if (!(y2 <= y && y <= y1)) { return false; }
                } else {
                    if (!(y1 <= y && y <= y2)) { return false; }
                }
                if (x3 >= x4) {
                    if (!(x4 <= x && x <= x3)) { return false; }
                } else {
                    if (!(x3 <= x && x <= x4)) { return false; }
                }
                if (y3 >= y4) {
                    if (!(y4 <= y && y <= y3)) { return false; }
                } else {
                    if (!(y3 <= y && y <= y4)) { return false; }
                }
            }
            return true;
        }
        for (let i = 0; i < e.length; i++) {
            for (let j = i + 1; j < e.length - 1; j++) {
                if (lineIntersect(e[i][0][1], e[i][0][0], e[i][1][1], e[i][1][0], e[j][0][1], e[j][0][0], e[j][1][1], e[j][1][0])) {
                    boo = true;
                }
            }
        }
        return boo;
    };
    
}

