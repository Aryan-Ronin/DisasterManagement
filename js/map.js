let mapAnimationActive = true;
let currentFilter = 'all';
let selectedRegion = null;

function initializeEnhancedMap() {
    const disasterZones = document.querySelectorAll('.disaster-zone');
    const tooltip = document.getElementById('regionTooltip');
    
    disasterZones.forEach(zone => {
        zone.addEventListener('click', function(e) {
            const region = this.getAttribute('data-region');
            const disaster = this.getAttribute('data-disaster');
            const intensity = this.getAttribute('data-intensity');
            
            showRegionTooltip(e, region, disaster, intensity);
            updateRiskIndicator(intensity);
            selectedRegion = region;
        });
        
        zone.addEventListener('mouseenter', function(e) {
            if (!selectedRegion) {
                const region = this.getAttribute('data-region');
                const disaster = this.getAttribute('data-disaster');
                const intensity = this.getAttribute('data-intensity');
                
                showQuickTooltip(e, region, disaster, intensity);
            }
        });
        
        zone.addEventListener('mouseleave', function() {
            if (!selectedRegion) {
                hideTooltip();
            }
        });
    });
    
    const cityMarkers = document.querySelectorAll('.city-marker');
    cityMarkers.forEach(marker => {
        marker.addEventListener('click', function() {
            const city = this.getAttribute('data-city');
            showCityInfo(city);
        });
    });
    
    startRealTimeUpdates();
    
    if (currentUser && currentUser.region) {
        highlightUserRegion(currentUser.region);
    }
}

function showRegionTooltip(event, region, disaster, intensity) {
    const tooltip = document.getElementById('regionTooltip');
    const rect = event.target.closest('svg').getBoundingClientRect();
    
    document.getElementById('tooltipTitle').textContent = region;
    document.getElementById('tooltipDisaster').textContent = disaster.charAt(0).toUpperCase() + disaster.slice(1);
    document.getElementById('tooltipIntensity').textContent = intensity + ' Risk';
    document.getElementById('tooltipIntensity').className = `intensity-badge ${intensity.toLowerCase().replace(' ', '')}`;
    document.getElementById('tooltipLastEvent').textContent = getLastEventData(region);
    document.getElementById('tooltipScore').textContent = getPreparednessScore(region);
    
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    tooltip.style.left = (x + 20) + 'px';
    tooltip.style.top = (y - 50) + 'px';
    tooltip.style.display = 'block';
    
    setTimeout(() => {
        tooltip.classList.add('visible');
    }, 10);
}

function showQuickTooltip(event, region, disaster, intensity) {
    const quickTip = document.createElement('div');
    quickTip.className = 'quick-tooltip';
    quickTip.innerHTML = `
        <strong>${region}</strong><br>
        <span style="color: ${getDisasterColor(disaster)}">${disaster.toUpperCase()}</span> - ${intensity}
    `;
    quickTip.style.cssText = `
        position: absolute;
        background: rgba(0,0,0,0.8);
        color: white;
        padding: 0.5rem;
        border-radius: 4px;
        font-size: 0.8rem;
        z-index: 1001;
        pointer-events: none;
        left: ${event.pageX + 10}px;
        top: ${event.pageY - 30}px;
    `;
    
    document.body.appendChild(quickTip);
    
    setTimeout(() => {
        quickTip.remove();
    }, 2000);
}

function hideTooltip() {
    const tooltip = document.getElementById('regionTooltip');
    tooltip.classList.remove('visible');
    setTimeout(() => {
        tooltip.style.display = 'none';
    }, 300);
    selectedRegion = null;
}

function filterByDisaster(disasterType) {
    const zones = document.querySelectorAll('.disaster-zone');
    
    if (currentFilter === disasterType) {
        currentFilter = 'all';
        zones.forEach(zone => {
            zone.classList.remove('filtered-out');
        });
    } else {
        currentFilter = disasterType;
        zones.forEach(zone => {
            const zoneDisaster = zone.getAttribute('data-disaster');
            if (zoneDisaster !== disasterType && zoneDisaster !== 'mixed') {
                zone.classList.add('filtered-out');
            } else {
                zone.classList.remove('filtered-out');
            }
        });
    }
    
    const legendItems = document.querySelectorAll('.legend-item[data-filter]');
    legendItems.forEach(item => {
        const filter = item.getAttribute('data-filter');
        item.style.background = filter === currentFilter ? 'rgba(0,123,255,0.2)' : '';
    });
}

function resetMapView() {
    currentFilter = 'all';
    selectedRegion = null;
    
    const zones = document.querySelectorAll('.disaster-zone');
    zones.forEach(zone => {
        zone.classList.remove('filtered-out', 'highlighted');
    });
    
    const legendItems = document.querySelectorAll('.legend-item[data-filter]');
    legendItems.forEach(item => {
        item.style.background = '';
    });
    
    hideTooltip();
    updateRiskIndicator('monitoring');
}

function toggleAnimation() {
    mapAnimationActive = !mapAnimationActive;
    const markers = document.querySelectorAll('.zone-marker');
    
    markers.forEach(marker => {
        marker.style.animation = mapAnimationActive ? 'pulse 2s infinite' : 'none';
    });
}

function showAllDisasters() {
    const zones = document.querySelectorAll('.disaster-zone');
    zones.forEach((zone, index) => {
        setTimeout(() => {
            zone.classList.add('highlighted');
            setTimeout(() => {
                zone.classList.remove('highlighted');
            }, 1000);
        }, index * 200);
    });
}

function updateRiskIndicator(intensity) {
    const riskValue = document.getElementById('riskValue');
    const indicator = document.getElementById('riskIndicator');
    
    riskValue.textContent = intensity.toUpperCase();
    riskValue.className = `risk-value ${intensity.toLowerCase().replace(' ', '')}`;
    
    const borderColors = {
        'very high': '#dc3545',
        'high': '#fd7e14',
        'medium': '#ffc107',
        'low': '#28a745',
        'monitoring': '#28a745'
    };
    
    indicator.style.borderLeftColor = borderColors[intensity.toLowerCase()] || '#28a745';
    document.getElementById('lastUpdate').textContent = new Date().toLocaleTimeString();
}

function startRealTimeUpdates() {
    setInterval(() => {
        const risks = ['monitoring', 'low', 'medium'];
        const randomRisk = risks[Math.floor(Math.random() * risks.length)];
        
        if (!selectedRegion) {
            updateRiskIndicator(randomRisk);
        }
    }, 30000);
}

function highlightUserRegion(userRegion) {
    const regionMap = {
        'north': 'North India',
        'east': 'East India',
        'west': 'West India',
        'south': 'Central India',
        'coastal': 'Coastal Areas'
    };
    
    const targetRegion = regionMap[userRegion];
    if (targetRegion) {
        const zone = document.querySelector(`[data-region="${targetRegion}"]`);
        if (zone) {
            setTimeout(() => {
                zone.classList.add('highlighted');
                setTimeout(() => {
                    zone.classList.remove('highlighted');
                }, 2000);
            }, 1000);
        }
    }
}

function getDisasterColor(disaster) {
    const colors = {
        earthquake: '#ff4444',
        flood: '#4444ff',
        cyclone: '#44aa44',
        drought: '#ffa500',
        mixed: '#aa44aa'
    };
    return colors[disaster] || '#666';
}

function getLastEventData(region) {
    const eventData = {
        'North India': 'Mar 2024',
        'East India': 'Aug 2024',
        'Coastal Areas': 'Oct 2024',
        'West India': 'Jan 2024',
        'Central India': 'Jun 2024'
    };
    return eventData[region] || 'N/A';
}

function getPreparednessScore(region) {
    const scores = {
        'North India': '72%',
        'East India': '78%',
        'Coastal Areas': '85%',
        'West India': '69%',
        'Central India': '75%'
    };
    return scores[region] || '70%';
}

function exploreRegion() {
    if (selectedRegion) {
        localStorage.setItem('selectedRegion', selectedRegion);
        window.location.href = 'simulations.html';
    }
}

function showCityInfo(city) {
    alert(`📍 ${city}\nMajor metropolitan area with specific disaster preparedness protocols.\nClick on simulations to practice city-specific scenarios.`);
}

document.addEventListener('DOMContentLoaded', function() {
    setTimeout(initializeEnhancedMap, 1000);
});

window.addEventListener('resize', function() {
    hideTooltip();
});

document.addEventListener('click', function(e) {
    if (!e.target.closest('.region-tooltip') && !e.target.closest('.disaster-zone')) {
        hideTooltip();
    }
});
