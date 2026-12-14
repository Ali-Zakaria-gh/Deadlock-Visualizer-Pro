class DeadlockLogic {
    /**
     * Banker's Algorithm for Deadlock Avoidance.
     */
    static isSafe(processes, avail, maxClaim, alloc) {
        const nProcesses = processes.length;
        const nResources = avail.length;

        let work = [...avail];
        let finish = new Array(nProcesses).fill(false);
        let safeSequence = [];

        // Need = Max - Allocation
        let need = alloc.map((row, i) => row.map((val, j) => maxClaim[i][j] - val));

        for (let k = 0; k < nProcesses; k++) {
            let found = false;
            for (let p = 0; p < nProcesses; p++) {
                if (!finish[p]) {
                    // Check if Need[p] <= Work
                    let canAlloc = true;
                    for (let j = 0; j < nResources; j++) {
                        if (need[p][j] > work[j]) {
                            canAlloc = false;
                            break;
                        }
                    }

                    if (canAlloc) {
                        for (let j = 0; j < nResources; j++) {
                            work[j] += alloc[p][j];
                        }
                        finish[p] = true;
                        safeSequence.push(processes[p].id);
                        found = true;
                        break;
                    }
                }
            }
            if (!found) break;
        }

        const isSafeState = safeSequence.length === nProcesses;
        return { isSafe: isSafeState, sequence: safeSequence };
    }

    /**
     * Deadlock Detection Algorithm (Circular Wait Detection).
     * Returns the set of processes involved in a deadlock cycle.
     */
    static detectDeadlock(processes, resources, allocations, requests) {
        // Build an adjacency list for the RAG
        // P -> R if process requests resource
        // R -> P if resource is allocated to process
        let adj = new Map();
        let nodes = [...processes.map(p => p.id), ...resources.map(r => r.id)];
        nodes.forEach(id => adj.set(id, []));

        // Assignment Edges: R -> P
        allocations.forEach((row, pIdx) => {
            row.forEach((val, rIdx) => {
                if (val > 0) adj.get(resources[rIdx].id).push(processes[pIdx].id);
            });
        });

        // Request Edges: P -> R
        requests.forEach((row, pIdx) => {
            row.forEach((val, rIdx) => {
                if (val > 0) adj.get(processes[pIdx].id).push(resources[rIdx].id);
            });
        });

        // DFS for cycle detection
        let visited = new Set();
        let recStack = new Set();
        let deadlockedNodes = new Set();

        function findCycles(u, path) {
            visited.add(u);
            recStack.add(u);
            path.push(u);

            for (let v of adj.get(u)) {
                if (!visited.has(v)) {
                    if (findCycles(v, path)) return true;
                } else if (recStack.has(v)) {
                    // Cycle detected!
                    let cycleIdx = path.indexOf(v);
                    path.slice(cycleIdx).forEach(node => deadlockedNodes.add(node));
                    return true;
                }
            }

            recStack.delete(u);
            path.pop();
            return false;
        }

        nodes.forEach(node => {
            if (!visited.has(node)) {
                findCycles(node, []);
            }
        });

        return {
            isDeadlocked: deadlockedNodes.size > 0,
            involved: Array.from(deadlockedNodes)
        };
    }
}

class DeadlockApp {
    constructor() {
        this.processes = [
            { id: 'P1', name: 'Process 1' },
            { id: 'P2', name: 'Process 2' },
            { id: 'P3', name: 'Process 3' }
        ];
        this.resources = [
            { id: 'R1', name: 'R1', total: 3, available: 1 },
            { id: 'R2', name: 'R2', total: 2, available: 1 },
            { id: 'R3', name: 'R3', total: 2, available: 1 }
        ];

        // matrices[pIdx][rIdx]
        this.allocation = [
            [1, 0, 0], // P1 has 1 of R1
            [0, 1, 0], // P2 has 1 of R2
            [0, 0, 1]  // P3 has 1 of R3
        ];
        this.request = [
            [0, 1, 0], // P1 requests R2
            [0, 0, 1], // P2 requests R3
            [0, 0, 0]  // P3 requests nothing
        ];
        this.maxClaim = [
            [2, 2, 2],
            [2, 2, 2],
            [2, 2, 2]
        ];

        this.visualizer = new DeadlockVisualizer('rag-svg');
        this.initUI();
        this.updateSystem();
        this.startTimer();
    }

    initUI() {
        this.renderBadges();
        window.addEventListener('resize', () => this.visualizer.resize());
    }

    renderBadges() {
        const resContainer = document.getElementById('available-resources');
        resContainer.innerHTML = '';
        this.resources.forEach((r, idx) => {
            const badge = document.createElement('span');
            badge.className = `badge res-r${(idx % 3) + 1}`;
            badge.innerHTML = `${r.id} <span>${r.available}</span>`;
            resContainer.appendChild(badge);
        });

        const procContainer = document.getElementById('process-queue');
        procContainer.innerHTML = '';
        this.processes.forEach(p => {
            const badge = document.createElement('span');
            badge.className = 'badge';
            badge.textContent = p.id;
            procContainer.appendChild(badge);
        });
    }

    updateSystem() {
        // Run detection
        const detection = DeadlockLogic.detectDeadlock(this.processes, this.resources, this.allocation, this.request);
        
        // Run avoidance (optional check for logs)
        const avoidance = DeadlockLogic.isSafe(this.processes, this.getAvailableArray(), this.maxClaim, this.allocation);

        // Update UI State
        const statusEl = document.getElementById('system-status');
        const alertEl = document.getElementById('deadlock-alert');
        const involvedEl = document.getElementById('involved-processes');
        const actionEl = document.getElementById('recommended-action');

        if (detection.isDeadlocked) {
            statusEl.textContent = 'Deadlock!';
            statusEl.className = 'status-deadlock';
            alertEl.style.display = 'block';
            document.getElementById('deadlock-desc').textContent = `Cycle Detected (${detection.involved.join(', ')})`;
            involvedEl.textContent = detection.involved.filter(id => id.startsWith('P')).join(', ');
            actionEl.textContent = 'Terminate Process ' + detection.involved.find(id => id.startsWith('P'));
            this.log(`DEADLOCK DETECTED involving: ${detection.involved.join(', ')}`, 'alert');
        } else {
            statusEl.textContent = avoidance.isSafe ? 'Safe' : 'Unsafe';
            statusEl.className = avoidance.isSafe ? 'status-safe' : 'status-deadlock';
            alertEl.style.display = 'none';
            involvedEl.textContent = '-';
            actionEl.textContent = avoidance.isSafe ? 'None' : 'Monitor closely';
        }

        this.renderBadges();
        this.visualizer.draw(this.processes, this.resources, this.allocation, this.request, detection.involved);
    }

    getAvailableArray() {
        return this.resources.map(r => r.available);
    }

    log(msg, type = 'info') {
        const logEl = document.getElementById('event-log');
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        const prefix = type === 'alert' ? '[ALERT] ' : type === 'action' ? '[ACTION] ' : '[INFO] ';
        entry.textContent = `${prefix}${msg}`;
        logEl.prepend(entry);
    }

    clearLogs() {
        document.getElementById('event-log').innerHTML = '';
    }

    // Modal & Control Handlers
    openAddProcess() {
        const id = `P${this.processes.length + 1}`;
        this.processes.push({ id, name: `Process ${id}` });
        this.allocation.push(new Array(this.resources.length).fill(0));
        this.request.push(new Array(this.resources.length).fill(0));
        this.maxClaim.push(new Array(this.resources.length).fill(2));
        this.log(`Added new process ${id}`, 'info');
        this.updateSystem();
    }

    openRequestResource() {
        this.showModal('Request Resource', `
            <div class="form-field">
                <label>Process</label>
                <select id="req-p">
                    ${this.processes.map((p, i) => `<option value="${i}">${p.id}</option>`).join('')}
                </select>
            </div>
            <div class="form-field">
                <label>Resource</label>
                <select id="req-r">
                    ${this.resources.map((r, i) => `<option value="${i}">${r.id} (Avail: ${r.available})</option>`).join('')}
                </select>
            </div>
        `, () => {
            const pIdx = parseInt(document.getElementById('req-p').value);
            const rIdx = parseInt(document.getElementById('req-r').value);
            
            // Check avoidance if avoidance is active
            this.request[pIdx][rIdx] = 1;
            this.log(`${this.processes[pIdx].id} requested ${this.resources[rIdx].id}`, 'info');
            
            // Try to assign if available
            if (this.resources[rIdx].available > 0) {
                this.assignResource(pIdx, rIdx);
            } else {
                this.log(`${this.resources[rIdx].id} unavailable. ${this.processes[pIdx].id} is waiting.`, 'info');
            }
            this.updateSystem();
            this.closeModal();
        });
    }

    openReleaseResource() {
        this.showModal('Release Resource', `
            <div class="form-field">
                <label>Process</label>
                <select id="rel-p">
                    ${this.processes.map((p, i) => `<option value="${i}">${p.id}</option>`).join('')}
                </select>
            </div>
            <div class="form-field">
                <label>Resource</label>
                <select id="rel-r">
                    ${this.resources.map((r, i) => `<option value="${i}">${r.id}</option>`).join('')}
                </select>
            </div>
        `, () => {
            const pIdx = parseInt(document.getElementById('rel-p').value);
            const rIdx = parseInt(document.getElementById('rel-r').value);
            
            if (this.allocation[pIdx][rIdx] > 0) {
                this.allocation[pIdx][rIdx]--;
                this.resources[rIdx].available++;
                this.log(`${this.processes[pIdx].id} released ${this.resources[rIdx].id}`, 'action');
                
                // Check if anyone can now have it
                this.checkPendingRequests();
            }
            this.updateSystem();
            this.closeModal();
        });
    }

    assignResource(pIdx, rIdx) {
        this.resources[rIdx].available--;
        this.allocation[pIdx][rIdx]++;
        this.request[pIdx][rIdx] = 0;
        this.log(`Assigned ${this.resources[rIdx].id} to ${this.processes[pIdx].id}`, 'action');
    }

    checkPendingRequests() {
        for (let rIdx = 0; rIdx < this.resources.length; rIdx++) {
            if (this.resources[rIdx].available > 0) {
                for (let pIdx = 0; pIdx < this.processes.length; pIdx++) {
                    if (this.request[pIdx][rIdx] > 0) {
                        this.assignResource(pIdx, rIdx);
                        if (this.resources[rIdx].available === 0) break;
                    }
                }
            }
        }
    }

    runDetection() {
        this.log('Manual Detection Scan triggered...', 'info');
        this.updateSystem();
    }

    manualRecovery() {
        const detection = DeadlockLogic.detectDeadlock(this.processes, this.resources, this.allocation, this.request);
        if (detection.isDeadlocked) {
            const pId = detection.involved.find(id => id.startsWith('P'));
            const pIdx = this.processes.findIndex(p => p.id === pId);
            this.terminateProcess(pIdx);
        } else {
            this.log('No deadlock found to recover from.', 'info');
        }
    }

    terminateProcess(idx) {
        if (idx === -1) return;
        const pId = this.processes[idx].id;
        
        // Release all resources
        this.allocation[idx].forEach((val, rIdx) => {
            this.resources[rIdx].available += val;
        });

        this.processes.splice(idx, 1);
        this.allocation.splice(idx, 1);
        this.request.splice(idx, 1);
        this.maxClaim.splice(idx, 1);

        this.log(`TERMINATED ${pId}. Resources released.`, 'alert');
        this.checkPendingRequests();
        this.updateSystem();
    }

    // Modal logic
    showModal(title, content, onSubmit) {
        document.getElementById('modal-title').textContent = title;
        document.getElementById('modal-content').innerHTML = content;
        const overlay = document.getElementById('modal-overlay');
        overlay.style.display = 'flex';
        
        const submitBtn = document.getElementById('modal-submit');
        const newSubmit = submitBtn.cloneNode(true);
        submitBtn.parentNode.replaceChild(newSubmit, submitBtn);
        newSubmit.addEventListener('click', onSubmit);
    }

    closeModal() {
        document.getElementById('modal-overlay').style.display = 'none';
    }

    startTimer() {
        let seconds = 0;
        setInterval(() => {
            seconds++;
            const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
            const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
            const s = (seconds % 60).toString().padStart(2, '0');
            document.getElementById('app-timer').textContent = `${h}:${m}:${s}`;
        }, 1000);
    }
}
