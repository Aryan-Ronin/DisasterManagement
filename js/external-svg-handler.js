// External SVG Handler for India Map
class ExternalSVGHandler {
    constructor() {
        this.svgObject = null;
        this.svgDoc = null;
        this.isLoaded = false;
    }

    init() {
        window.addEventListener('load', () => {
            this.loadSVG();
            this.setupOverlayInteractions();
        });
    }

    loadSVG() {
        this.svgObject = document.getElementById('india-svg-map');
        
        if (this.svgObject) {
            this.svgObject.addEventListener('load', () => {
                this.svgDoc = this.svgObject.contentDocument;
                this.isLoaded = true;
                this.enhanceSVG();
                this.addSVGInteractivity();
            });
        }
    }

    enhanceSVG() {
        if (!this.svgDoc) return;

        // Add styles to the SVG document
        const style = this.svgDoc.createElement('style');
        style.textContent = `
            path, polygon, circle {
                transition: all 0.3s ease;
                cursor: pointer;
            }
            path:hover, polygon:hover {
                filter: brightness(1.1);
                stroke-width: 2;
                stroke: #2c3e50;
            }
        `;
        this.svgDoc.querySelector('svg').appendChild(style);

        // Color different regions
        this.colorRegions();
    }

    colorRegions() {
        if (!this.svgDoc) return;

        const regions = [
            { id: 'north-india', color: '#e8f4fd', disaster: 'earthquake' },
            { id: 'east-india', color: '#e8f4fd', disaster: 'flood' },
            { id: 'west-india', color: '#e8f4fd', disaster: 'drought' },
            { id: 'south-india', color: '#e8f4fd', disaster: 'cyclone' }
        ];

        regions.forEach(region => {
            const element = this.svgDoc.getElementById(region.id);
            if (element) {
                element.setAttribute('fill', region.color);
                element.setAttribute('data-disaster', region.disaster);
            }
        });
    }

    addSVGInteractivity() {
        if (!this.svgDoc) return;

        // Add click handlers to all path elements
        const paths = this.svgDoc.querySelectorAll('path, polygon');
        
        paths.forEach(path => {
            path.addEventListener('click', (e) => {
                this.handleRegionClick(e.target);
            });
        });
    }

    setupOverlayInteractions() {
        const overlays = document.querySelectorAll('.disaster-overlay');
        
        overlays.forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                const region = overlay.getAttribute('data-region');
                const disaster = overlay.getAttribute('data-disaster');
                const intensity = overlay.getAttribute('data-intensity');
                
                this.showRegionDetails(region, disaster, intensity, e);
            });
        });
    }

    handleRegionClick(element) {
        const disaster = element.getAttribute('data-disaster') || 'general';
        const regionName = this.getRegionName(element);
        
        this.showRegionDetails(regionName, disaster, 'Medium', null);
    }

    getRegionName(element) {
        const id = element.getAttribute('id');
        if (id) {
            return id.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase());
        }
        return 'Selected Region';
    }

    showRegionDetails(region, disaster, intensity, event) {
        const tooltip = document.getElementById('regionTooltip');
        
        // Update tooltip content
        document.getElementById('tooltipTitle').textContent = region;
        document.getElementById('tooltipDisaster').textContent = disaster.charAt(0).toUpperCase() + disaster.slice(1);
        document.getElementById('tooltipIntensity').textContent = intensity + ' Risk';
        document.getElementById('tooltipLastEvent').textContent = this.getLastEventData(region);
        
        // Position tooltip
        if (event) {
            tooltip.style.left = (event.pageX + 10) + 'px';
            tooltip.style.top = (event.pageY - 50) + 'px';
        } else {
            tooltip.style.left = '50%';
            tooltip.style.top = '50%';
            tooltip.style.transform = 'translate(-50%, -50%)';
        }
        
        tooltip.style.display = 'block';
        
        // Store selected region for further actions
        window.selectedRegion = region;
    }

    getLastEventData(region) {
        const eventData = {
            'North India': 'Mar 2024',
            'East India': 'Aug 2024',
            'South India': 'Oct 2024',
            'West India': 'Jan 2024',
            'Central India': 'Jun 2024'
        };
        return eventData[region] || 'N/A';
    }
}

// Global functions for compatibility
function resetMapView() {
    const overlays = document.querySelectorAll('.disaster-overlay');
    overlays.forEach(overlay => {
        overlay.style.transform = 'scale(1)';
        overlay.style.opacity = '1';
    });
    hideTooltip();
}

function toggleAnimation() {
    const overlays = document.querySelectorAll('.disaster-overlay');
    overlays.forEach((overlay, index) => {
        setTimeout(() => {
            overlay.style.animation = overlay.style.animation ? '' : `pulse 2s infinite ${index * 0.5}s`;
        }, index * 100);
    });
}

function showAllDisasters() {
    const overlays = document.querySelectorAll('.disaster-overlay');
    overlays.forEach((overlay, index) => {
        setTimeout(() => {
            overlay.style.transform = 'scale(1.2)';
            setTimeout(() => {
                overlay.style.transform = 'scale(1)';
            }, 1000);
        }, index * 200);
    });
}

function hideTooltip() {
    document.getElementById('regionTooltip').style.display = 'none';
}

function exploreRegion() {
    if (window.selectedRegion) {
        localStorage.setItem('selectedRegion', window.selectedRegion);
        window.location.href = 'simulations.html';
    }
}

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0% { transform: scale(1); opacity: 0.8; }
        50% { transform: scale(1.1); opacity: 1; }
        100% { transform: scale(1); opacity: 0.8; }
    }
`;
document.head.appendChild(style);

// Initialize the handler
const svgHandler = new ExternalSVGHandler();
svgHandler.init();
