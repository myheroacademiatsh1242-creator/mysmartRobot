const roads = [
  "Alice's House-Bob's House",   "Alice's House-Post Office",
  "Daria's House-Ernie's House", "Ernie's House-Grete's House",
  "Grete's House-Shop",          "Marketplace-Post Office",
  "Marketplace-Town Hall",       "Alice's House-Cabin",
  "Bob's House-Town Hall",       "Daria's House-Town Hall",
  "Grete's House-Farm",          "Marketplace-Farm",
  "Marketplace-Shop",            "Shop-Town Hall"
];

function buildGraph(edges) {
  let graph = Object.create(null);
  function addEdge(from, to) {
    if (from in graph) {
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
    } else {
      let parcels = this.parcels.map(p => {
        if (p.place != this.place) return p;
        return {place: destination, address: p.address};
      }).filter(p => p.place != p.address);
      return new VillageState(destination, parcels);
    }
  }
} 

function runRobot(state, robot, memory) {
  for (let turn = 0;; turn++) {
    if (state.parcels.length == 0) {
      console.log(`Done in ${turn} turns`);
      break;
    }
    let action = robot(state, memory);
    state = state.move(action.direction);
    memory = action.memory;
    console.log(`Moved to ${action.direction}`);
  }
} 
 
function randomPick(array) {
  let choice = Math.floor(Math.random() * array.length);
  return array[choice];
}

function randomRobot(state) {
  return {direction: randomPick(roadGraph[state.place])};
}


VillageState.random = function(parcelCount = 5) {
  let parcels = [];
  for (let i = 0; i < parcelCount; i++) {
    let address = randomPick(Object.keys(roadGraph));
    let place;
    do {
      place = randomPick(Object.keys(roadGraph));
    } while (place == address);
    parcels.push({place, address});
  }
  return new VillageState("Post Office", parcels);
}; 

const mailRoute = [
  "Alice's House", "Cabin", "Alice's House", "Bob's House",
  "Town Hall", "Daria's House", "Ernie's House", "Grete's House",
  "Shop", "Grete's House", "Farm", "Marketplace", "Post Office"
];

function routeRobot(state, memory) {
  if (memory.length == 0) {
    memory = mailRoute;
  }
  return {direction: memory[0], memory: memory.slice(1)};
} 


function findRoute(graph, from, to) {
  let work = [{at: from, route: []}];
  for (let i = 0; i < work.length; i++) {
    let {at, route} = work[i];
    for (let place of graph[at]) {
      if (place == to) return route.concat(place);
      if (!work.some(w => w.at == place)) {
        work.push({at: place, route: route.concat(place)});
      }
    }
  }
}

// 2. Bộ não Robot thông minh
function goalOrientedRobot({place, parcels}, route) {
  if (route.length == 0) {
    let parcel = parcels[0];
    if (parcel.place != place) {
      route = findRoute(roadGraph, place, parcel.place);
    } else {
      route = findRoute(roadGraph, place, parcel.address);
    }
  }
  return {direction: route[0], memory: route.slice(1)};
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

function countSteps(state, robot, memory) {
  for (let steps = 0;; steps++) {
    if (state.parcels.length == 0) {
      return steps;
    }

    let action = robot(state, memory);
    state = state.move(action.direction);
    memory = action.memory;
  }
}

function compareRobots(robot1, memory1, robot2, memory2) {

  let total1 = 0;
  let total2 = 0;

  for (let i = 0; i < 100; i++) {

    let state = VillageState.random();

    total1 += countSteps(state, robot1, memory1);
    total2 += countSteps(state, robot2, memory2);

  }

  let avg1 = total1 / 100;
  let avg2 = total2 / 100;

  console.log("========== RESULT ==========");
  console.log("Total tests:", 100);

  console.log("----------------------------");

  console.log("Goal Oriented Robot");
  console.log("Total steps:", total1);
  console.log("Average:", avg1.toFixed(2), "steps");

  console.log("----------------------------");

  console.log("My Smart Robot");
  console.log("Total steps:", total2);
  console.log("Average:", avg2.toFixed(2), "steps");

  console.log("----------------------------");

  if (avg2 < avg1) {
    console.log(
      "My Smart Robot is better by",
      (avg1 - avg2).toFixed(2),
      "steps"
    );

    console.log(
      "Improvement:",
      (((avg1 - avg2) / avg1) * 100).toFixed(2) + "%"
    );
  } else if (avg1 < avg2) {
    console.log(
      "Goal Oriented Robot is better by",
      (avg2 - avg1).toFixed(2),
      "steps"
    );

    console.log(
      "Difference:",
      (((avg2 - avg1) / avg2) * 100).toFixed(2) + "%"
    );
  } else {
    console.log("Both robots have the same performance.");
  }

}


compareRobots(
    goalOrientedRobot,
    [],
    mySmartRobot,
    []
); 

