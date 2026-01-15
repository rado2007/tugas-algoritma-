// Struktur graf untuk TSP
const graph = {
    a: { b: 12, c: 10, d: 5 },
    b: { a: 12, d: 8 },
    c: { a: 10, d: 15 },
    d: { a: 5, b: 8, c: 15 }
};

// Fungsi untuk menghitung batas bawah (lower bound)
function calculateLowerBound(path, visited) {
    let lowerBound = 0;

    // Jika path kosong, kita mulai dari kota awal
    if (path.length === 0) return 0;

    // Tambahkan biaya path yang sudah ditempuh
    for (let i = 0; i < path.length - 1; i++) {
        lowerBound += graph[path[i]][path[i + 1]];
    }

    // Untuk setiap kota yang belum dikunjungi, tambahkan biaya minimum keluar
    for (const city in graph) {
        if (!visited.has(city)) {
            let minCost = Infinity;
            for (const neighbor in graph[city]) {
                if (graph[city][neighbor] < minCost) {
                    minCost = graph[city][neighbor];
                }
            }
            lowerBound += minCost;
        }
    }

    // Tambahkan biaya minimum untuk kembali ke kota awal
    if (path.length > 0) {
        const lastCity = path[path.length - 1];
        let minReturnCost = Infinity;
        for (const neighbor in graph[lastCity]) {
            if (graph[lastCity][neighbor] < minReturnCost) {
                minReturnCost = graph[lastCity][neighbor];
            }
        }
        lowerBound += minReturnCost;
    }

    return lowerBound;
}

// Implementasi Branch and Bound untuk TSP
function tspBranchAndBound(startCity) {
    // Priority queue untuk menyimpan node-node yang akan dieksplorasi
    // Setiap node memiliki format: { path, cost, lowerBound }
    const priorityQueue = [];
    const visited = new Set();
    visited.add(startCity);

    // Node awal
    const initialNode = {
        path: [startCity],
        cost: 0,
        lowerBound: calculateLowerBound([startCity], visited)
    };

    priorityQueue.push(initialNode);

    let bestPath = null;
    let bestCost = Infinity;

    // Simpan state space tree untuk visualisasi
    const stateSpaceTree = [];

    while (priorityQueue.length > 0) {
        // Urutkan berdasarkan lower bound (nilai terkecil pertama)
        priorityQueue.sort((a, b) => a.lowerBound - b.lowerBound);

        // Ambil node dengan lower bound terkecil
        const currentNode = priorityQueue.shift();
        const { path, cost, lowerBound } = currentNode;

        // Jika lower bound sudah lebih besar dari best cost, skip
        if (lowerBound >= bestCost) continue;

        // Jika path sudah mencakup semua kota
        if (path.length === Object.keys(graph).length) {
            // Tambahkan biaya untuk kembali ke kota awal
            const returnCost = graph[path[path.length - 1]][startCity];
            const totalCost = cost + returnCost;

            // Update best solution jika ditemukan solusi yang lebih baik
            if (totalCost < bestCost) {
                bestCost = totalCost;
                bestPath = [...path, startCity];
            }
            continue;
        }

        // Eksplorasi tetangga-tetangga dari kota terakhir
        const lastCity = path[path.length - 1];
        for (const neighbor in graph[lastCity]) {
            if (!visited.has(neighbor)) {
                const newVisited = new Set(visited);
                newVisited.add(neighbor);

                const newPath = [...path, neighbor];
                const newCost = cost + graph[lastCity][neighbor];
                const newLowerBound = calculateLowerBound(newPath, newVisited);

                // Tambahkan ke priority queue jika lower bound lebih kecil dari best cost
                if (newLowerBound < bestCost) {
                    priorityQueue.push({
                        path: newPath,
                        cost: newCost,
                        lowerBound: newLowerBound
                    });

                    // Tambahkan ke state space tree
                    stateSpaceTree.push({
                        parent: path.join(' -> '),
                        child: newPath.join(' -> '),
                        cost: newCost,
                        lowerBound: newLowerBound
                    });
                }
            }
        }
    }

    return {
        bestPath,
        bestCost,
        stateSpaceTree
    };
}

// Jalankan algoritma dimulai dari kota "d"
const result = tspBranchAndBound('d');

// Tampilkan hasil
console.log('Hasil TSP dengan Branch and Bound:');
console.log('Path terbaik:', result.bestPath.join(' -> '));
console.log('Biaya minimum:', result.bestCost);

// Tampilkan state space tree
console.log('\nState Space Tree:');
result.stateSpaceTree.forEach(node => {
    console.log(`${node.parent} -> ${node.child} (Cost: ${node.cost}, Lower Bound: ${node.lowerBound})`);
});