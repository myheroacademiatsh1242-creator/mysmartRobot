const roads = [
  "Alice's House-Bob's House",
  "Alice's House-Cabin",
  "Alice's House-Post Office",
  "Bob's House-Town Hall",
  "Daria's House-Ernie's House",
  "Daria's House-Town Hall",
  "Ernie's House-Grete's House",
  "Grete's House-Farm",
  "Grete's House-Shop",
  "Marketplace-Farm",
  "Marketplace-Post Office",
  "Marketplace-Shop",
  "Marketplace-Town Hall",
  "Shop-Town Hall"
];

function buildGraph(edges) {
  let graph = Object.create(null);

  function addEdge(from, to) {
    if (graph[from]) {
      graph[from].push(to);
    } else {
      graph[from] = [to];
    }
  }

  for (let [from, to] of edges.map(r => r.split("-"))) {
    addEdge(from, to);
    addEdge(to, from);
  }

  return graph;
}

const roadGraph = buildGraph(roads);

class VillageState {
  constructor(place, parcels) {
    this.place = place;
    this.parcels = parcels;
  }

  move(destination) {
    if (!roadGraph[this.place].includes(destination)) {
      return this;
    }

    let parcels = this.parcels
      .map(parcel => {
        if (parcel.place != this.place) return parcel;

        return {
          place: destination,
          address: parcel.address
        };
      })
      .filter(parcel => parcel.place != parcel.address);

    return new VillageState(destination, parcels);
  }
}

function randomPick(array) {
  let choice = Math.floor(Math.random() * array.length);
  return array[choice];
}


function mySmartRobot({ place, parcels }, route) {

  if (route.length == 0) {

    let plans = parcels.map(parcel => {

      let path;
      let score = 0;

      if (parcel.place != place) {

        path = findRoute(
          roadGraph,
          place,
          parcel.place
        );

        score += 5;

        for (let other of parcels) {

          if (
            other.place != place &&
            path.includes(other.place)
          ) {
            score += 3;
          }

        }

      } else {

        path = findRoute(
          roadGraph,
          place,
          parcel.address
        );

        score += 8;

        for (let other of parcels) {

          if (
            other.place == place ||
            path.includes(other.address)
          ) {
            score += 2;
          }

        }

      }

      score -= path.length;

      return {
        route: path,
        score: score
      };

    });

    route = plans.reduce((best, current) =>
      current.score > best.score ? current : best
    ).route;

  }

  return {
    direction: route[0],
    memory: route.slice(1)
  };

} 
 
console.log(mySmartRobot({ place: "Post Office", parcels: [{ place: "Post Office", address: "Alice's House" }] }, []));