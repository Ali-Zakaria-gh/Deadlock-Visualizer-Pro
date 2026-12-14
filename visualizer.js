class DeadlockVisualizer {
    constructor(svgId) {
        this.svg = document.getElementById(svgId);
        this.width = 800;
        this.height = 500;
        this.padding = 60;
    }

    resize() {
        // Handle responsive scaling if needed
    }

    draw(processes, resources, allocation, request, deadlockedNodes = []) {
        this.svg.innerHTML = '';
        
        // Marker for arrows
        const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
        defs.innerHTML = `
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="25" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#38bdf8" />
            </marker>
            <marker id="arrowhead-red" markerWidth="10" markerHeight="7" refX="25" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#f43f5e" />
            </marker>
        `;
        this.svg.appendChild(defs);

        const nodes = [];
        const nTotal = processes.length + resources.length;
        const centerX = this.width / 2;
        const centerY = this.height / 2;
        const radius = Math.min(centerX, centerY) - this.padding;

        // Calculate positions (Circular layout)
        processes.forEach((p, i) => {
            const angle = (i / nTotal) * 2 * Math.PI;
            nodes.push({
                id: p.id,
                x: centerX + radius * Math.cos(angle),
                y: centerY + radius * Math.sin(angle),
                type: 'process'
            });
        });

        resources.forEach((r, i) => {
            const angle = ((i + processes.length) / nTotal) * 2 * Math.PI;
            nodes.push({
                id: r.id,
                x: centerX + radius * Math.cos(angle),
                y: centerY + radius * Math.sin(angle),
                type: 'resource'
            });
        });

        // 1. Draw Edges
        // Assignment Edges: R -> P (Resource -> Process)
        allocation.forEach((row, pIdx) => {
            row.forEach((val, rIdx) => {
                if (val > 0) {
                    const rNode = nodes.find(n => n.id === resources[rIdx].id);
                    const pNode = nodes.find(n => n.id === processes[pIdx].id);
                    this.drawEdge(rNode, pNode, false, deadlockedNodes.includes(rNode.id) && deadlockedNodes.includes(pNode.id));
                }
            });
        });

        // Request Edges: P -> R (Process -> Resource)
        request.forEach((row, pIdx) => {
            row.forEach((val, rIdx) => {
                if (val > 0) {
                    const pNode = nodes.find(n => n.id === processes[pIdx].id);
                    const rNode = nodes.find(n => n.id === resources[rIdx].id);
                    this.drawEdge(pNode, rNode, true, deadlockedNodes.includes(pNode.id) && deadlockedNodes.includes(rNode.id));
                }
            });
        });

        // 2. Draw Nodes
        nodes.forEach(node => {
            const isDeadlocked = deadlockedNodes.includes(node.id);
            if (node.type === 'process') {
                this.drawProcessNode(node, isDeadlocked);
            } else {
                this.drawResourceNode(node, isDeadlocked);
            }
        });
    }

    drawProcessNode(node, isDeadlocked) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('cx', node.x);
        circle.setAttribute('cy', node.y);
        circle.setAttribute('r', 25);
        circle.setAttribute('class', 'node-p');
        if (isDeadlocked) circle.setAttribute('style', 'fill: #f43f5e; filter: drop-shadow(0 0 15px rgba(244, 63, 94, 0.6))');
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', node.x);
        text.setAttribute('y', node.y + 5);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('class', 'node-label');
        text.textContent = node.id;

        group.appendChild(circle);
        group.appendChild(text);
        this.svg.appendChild(group);
    }

    drawResourceNode(node, isDeadlocked) {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        
        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', node.x - 25);
        rect.setAttribute('y', node.y - 25);
        rect.setAttribute('width', 50);
        rect.setAttribute('height', 50);
        rect.setAttribute('rx', 8);
        rect.setAttribute('class', 'node-r');
        if (isDeadlocked) rect.setAttribute('style', 'fill: #f43f5e; filter: drop-shadow(0 0 15px rgba(244, 63, 94, 0.6))');
        
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', node.x);
        text.setAttribute('y', node.y + 5);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('class', 'node-label');
        text.textContent = node.id;

        group.appendChild(rect);
        group.appendChild(text);
        this.svg.appendChild(group);
    }

    drawEdge(from, to, isRequest, isDeadlock) {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        
        // Calculate point on edge of node
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        // Simple straight line with small curve for bidirectional edges
        const midX = (from.x + to.x) / 2 + (dy/dist) * 20;
        const midY = (from.y + to.y) / 2 - (dx/dist) * 20;

        const d = `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
        
        line.setAttribute('d', d);
        line.setAttribute('class', `edge ${isRequest ? 'request' : ''} ${isDeadlock ? 'deadlock' : ''}`);
        line.setAttribute('marker-end', `url(#${isDeadlock ? 'arrowhead-red' : 'arrowhead'})`);
        
        this.svg.appendChild(line);
    }
}
