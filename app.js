const API_URL = "https://phi-lab-server.vercel.app/api/v1/lab/issues";
let allIssues = [];

// Login Handling
document.getElementById('login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (user === 'admin' && pass === 'admin123') {
        document.getElementById('login-page').classList.add('hidden');
        document.getElementById('main-page').classList.remove('hidden');
        fetchIssues(); 
    } else {
        alert("Invalid Username or Password!");
    }
});

// Fetching 50 Data from API
async function fetchIssues() {
    toggleLoader(true);
    try {
        const res = await fetch(API_URL);
        const result = await res.json();
        allIssues = result.data; 
        renderIssues(allIssues);
    } catch (err) {
        console.error("Data fetch error:", err);
    } finally {
        toggleLoader(false);
    }
}

// Rendering Cards
function renderIssues(issues) {
    const container = document.getElementById('issues-container');
    document.getElementById('count-text').innerText = `${issues.length} Issues`;
    
    if (issues.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center py-20 text-gray-400">No issues found.</div>`;
        return;
    }

    container.innerHTML = issues.map(issue => {
        const isOpen = issue.status.toLowerCase() === 'open';
        const borderClass = isOpen ? 'border-t-[#22C55E]' : 'border-t-[#A855F7]';
        const statusIcon = isOpen ? 'assets/Open-Status.png' : 'assets/Closed- Status .png';

        return `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 p-5 cursor-pointer hover:shadow-md transition-all border-t-[5px] ${borderClass}"
             onclick="showIssueDetails(${issue.id})">
            
            <div class="flex justify-between items-center mb-3">
                <img src="${statusIcon}" class="w-5 h-5" alt="status">
                <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getPriorityStyles(issue.priority)}">
                    ${issue.priority}
                </span>
            </div>

            <h3 class="font-bold text-gray-800 text-[14px] mb-1 line-clamp-2 leading-tight h-10">${issue.title}</h3>
            <p class="text-gray-400 text-[11px] mb-4 line-clamp-2 h-8 leading-relaxed">${issue.description}</p>
            
            <div class="flex flex-wrap gap-2 mb-4">
                <span class="bg-red-50 text-red-400 px-2 py-0.5 rounded text-[10px] font-bold border border-red-100 flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-red-400"></span> BUG
                </span>
                <span class="bg-orange-50 text-orange-400 px-2 py-0.5 rounded text-[10px] font-bold border border-orange-100 flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-orange-400"></span> HELP WANTED
                </span>
            </div>

            <div class="pt-4 border-t border-gray-50 text-gray-400 text-[11px] flex justify-between items-center">
                <span>#${issue.id} by ${issue.author}</span>
                <span>${issue.createdAt}</span>
            </div>
        </div>`;
    }).join('');
}

// Detail Modal (As per 3rd Screenshot)
async function showIssueDetails(id) {
    try {
        const res = await fetch(`https://phi-lab-server.vercel.app/api/v1/lab/issue/${id}`);
        const result = await res.json();
        const issue = result.data;

        const modalContent = document.getElementById('modal-content');
        modalContent.innerHTML = `
            <h2 class="text-2xl font-bold text-gray-800 mb-2">${issue.title}</h2>
            
            <div class="flex items-center gap-2 mb-4">
                <span class="px-2 py-0.5 bg-[#22C55E] text-white text-[10px] font-extrabold rounded-md uppercase italic">Opened</span>
                <span class="text-xs text-gray-400">Opened by <span class="font-bold text-gray-600">${issue.author}</span> • ${issue.createdAt}</span>
            </div>
            
            <div class="flex gap-2 mb-8">
                 <span class="bg-red-50 text-red-400 px-2 py-0.5 rounded text-[10px] font-bold border border-red-100 flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-red-400"></span> BUG
                 </span>
                 <span class="bg-orange-50 text-orange-400 px-2 py-0.5 rounded text-[10px] font-bold border border-orange-100 flex items-center gap-1">
                    <span class="w-1.5 h-1.5 rounded-full bg-orange-400"></span> HELP WANTED
                 </span>
            </div>

            <p class="text-gray-500 text-[14px] mb-12 leading-relaxed">${issue.description}</p>

            <div class="flex gap-24 mb-10">
                <div>
                    <p class="text-[11px] text-gray-400 mb-1 font-bold uppercase tracking-wider">Assignee:</p>
                    <p class="text-[15px] font-bold text-gray-800">${issue.author}</p>
                </div>
                <div>
                    <p class="text-[11px] text-gray-400 mb-1 font-bold uppercase tracking-wider">Priority:</p>
                    <span class="px-3 py-1 bg-red-500 text-white text-[11px] font-extrabold rounded uppercase">${issue.priority}</span>
                </div>
            </div>

            <div class="flex justify-end">
                <button class="btn bg-[#4F46E5] hover:bg-indigo-700 text-white border-none px-10 rounded-lg h-10 min-h-0" onclick="issue_modal.close()">Close</button>
            </div>
        `;
        document.getElementById('issue_modal').showModal();
    } catch (err) {
        console.error("Modal Error:", err);
    }
}

// Search & Filter
document.getElementById('search-btn').addEventListener('click', async () => {
    const query = document.getElementById('search-input').value;
    if(!query) return renderIssues(allIssues);
    
    toggleLoader(true);
    try {
        const res = await fetch(`${API_URL}/search?q=${query}`);
        const result = await res.json();
        renderIssues(result.data || []);
    } catch (err) {
        console.error("Search failed");
    } finally {
        toggleLoader(false);
    }
});

function filterIssues(status, btn) {
    document.querySelectorAll('.tab-btn').forEach(b => {
        b.classList.remove('tab-active');
        b.classList.add('bg-white', 'border-gray-200');
    });
    btn.classList.add('tab-active');
    btn.classList.remove('bg-white', 'border-gray-200');

    if(status === 'all') {
        renderIssues(allIssues);
    } else {
        const filtered = allIssues.filter(i => i.status.toLowerCase() === status);
        renderIssues(filtered);
    }
}

function getPriorityStyles(priority) {
    const p = priority.toLowerCase();
    if(p === 'high') return 'bg-red-100 text-red-600';
    if(p === 'medium') return 'bg-orange-100 text-orange-600';
    return 'bg-blue-100 text-blue-600';
}

function toggleLoader(show) {
    document.getElementById('loader').classList.toggle('hidden', !show);
    document.getElementById('issues-container').classList.toggle('hidden', show);
}