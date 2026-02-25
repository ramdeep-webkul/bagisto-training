let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let searchText = "";

function saveTasks(){
    localStorage.setItem("tasks",JSON.stringify(tasks));
}

const profileImage = document.getElementById("profileImage");
const profilePreview = document.getElementById("profilePreview");

const savedProfile = localStorage.getItem("profileImage");
if(savedProfile){
    profilePreview.src = savedProfile;
    profilePreview.style.display = "block";
}

profileImage.addEventListener('change', function(){
    const file = this.files[0];
    if(file){
        const reader = new FileReader();

        reader.onload = function(e){
            profilePreview.src = e.target.result;
            profilePreview.style.display = 'block';
            localStorage.setItem("profileImage", e.target.result);
        };
        reader.readAsDataURL(file);
    }
});

function removeImage(){
    if(!confirm("Are you sure to delete the image")) return;

    localStorage.removeItem("profileImage");
    profilePreview.src = "none";
    profilePreview.style.display = 'none';
}


function addTask(){
    const title = document.getElementById('title').value.trim();
    if(!title){
        alert("Title is required for task");
        return;
    }

    const task = {
        id : Date.now(),
        title,
        description : document.getElementById('desc').value,
        date : document.getElementById('dueDate').value,
        priority : document.getElementById('priority').value,
        completed : false,
        createdAt : Date.now()
    };

    tasks.push(task);
    saveTasks();
    clearFields();
    showTasks();
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTask();
});

// asap changing the filtering criteria, the result is back
document.getElementById("filter").onchange = showTasks;
document.getElementById("sort").onchange = showTasks;

// clearing Input fields after adding the tasks
function clearFields(){
    document.getElementById("title").value = "";
    document.getElementById("desc").value = "",
    document.getElementById("dueDate").value = ""
}

// debounce timer
let timer;

document.getElementById("search").addEventListener("input",(e)=>{
    clearTimeout(timer);
    
    timer = setTimeout(() => {
    searchText = e.target.value.toLowerCase();
    showTasks();
  },400);
});

// displaying the tasks
function showTasks() {
    const list = document.getElementById("taskList");
    const status = document.getElementById("status");
    status.innerHTML = "";
    list.innerHTML = "";
    let completion_status,pending_status;
    completion_status = pending_status = 0;
    let filteredTask = [...tasks];


    filteredTask = filteredTask.filter((t) => t?.title?.toLowerCase().includes(searchText));

    const filter = document.getElementById("filter").value;

    // filtering by task status
    if (filter === "completed"){
        filteredTask = filteredTask.filter((t) => t.completed);
    } else if (filter === "pending") {
        filteredTask = filteredTask.filter((t) => !t.completed);
    } else if (filter === "high"){
        filteredTask = filteredTask.filter((t) => t.priority === "high");
    }

    //filtering by task duration

    const sort = document.getElementById("sort").value;

    if (sort === "created") {
        filteredTask.sort((a, b) => a.createdAt - b.createdAt);
    } else if (sort === "due") {
        filteredTask.sort((a, b) => (a.date) > (b.date) ? 1 : -1);
    } else if (sort === "priority") {
        filteredTask.sort((a, b) => (a.priority === "high" ? -1 : 1));
    }

    // pending to completed list moving down 
    filteredTask.sort((a, b) => a.completed - b.completed);

    filteredTask.forEach((task) => {
  
    const div = document.createElement("div");
    const dateObj = new Date(task.createdAt);
    const realDate = dateObj.toLocaleDateString();
    div.className = `task ${task.priority} ${task.completed ? "completed" : ""}`;

    if (task.completed=== true) completion_status++; 
    else pending_status++;

    div.innerHTML = `
        <div>
            <input type="checkbox"
                ${task.completed ? "checked" : ""}
                onchange="toggleComplete(${task.id})">

            <strong>${task.title}</strong><br>
            <small>${task.description || ""}</small><br>
            <small>Due: ${task.date || "N/A"}</small>
            <small>Created at : ${realDate|| "N/A"}</small>
        </div>

        <div class="actions">
            <button onclick="updateTask(${task.id})">Edit</button>
            <button onclick="deleteTask(${task.id})">Delete</button>
        </div>
        `;
    list.appendChild(div);
  });

  const p = document.createElement("p");
  p.innerHTML = `Completed Task : ${completion_status} , Pending Task : ${pending_status}`;

  status.appendChild(p);
}

function toggleComplete(id){
    const task = tasks.find((t) => t.id == id);
    task.completed = !task.completed;

    saveTasks();
    showTasks();
}

function deleteTask(id) {
  if (confirm("Should we need to delete this task now???")) {
    tasks = tasks.filter((t) => t.id !== id);

    saveTasks();
    showTasks();
  }
}

function updateTask(id){
    const task = tasks.find((t) => t.id == id);

    const newTitle = prompt("Update your title",task.title);
    if(newTitle === ""){
        alert("Title cannot be empty");
        return;
    }

    task.title = newTitle;

    const newDesc = prompt("Update description",task.description);
    task.description = newDesc;

    saveTasks();
    showTasks();
}

showTasks();