// Import Firebase modules
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore, collection, getDocs } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { logoutUser } from './auth.js';
import config from './config.js';

// Initialize Firebase
const firebaseConfig = config.firebase;

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- Load All Player Progress ---
async function loadAllPlayerProgress() {
    const rosterList = document.getElementById("playerRosterList");
    if (!rosterList) return;

    try {
        rosterList.innerHTML = `
            <p class="text-sm text-accent-light/60 text-center p-4">
                <i class="fas fa-spinner fa-spin mr-2"></i> Loading player data...
            </p>
        `;

        // Fetch progress data
        const progressRef = collection(db, 'progress');
        const progressSnapshot = await getDocs(progressRef);

        // Fetch users data to get names
        const usersRef = collection(db, 'users');
        const usersSnapshot = await getDocs(usersRef);

        // Create a map of user IDs to user info
        const userMap = {};
        usersSnapshot.forEach((doc) => {
            const user = doc.data();
            let displayName = user.username || 'Unknown';
            if (user.firstname || user.lastname) {
                displayName = `${user.firstname || ''} ${user.lastname || ''}`.trim();
            }
            userMap[doc.id] = {
                name: displayName,
                email: user.email || '',
                username: user.username || ''
            };
        });

        if (progressSnapshot.empty) {
            rosterList.innerHTML = `
                <p class="text-sm text-accent-light/60 text-center p-4">
                    <i class="fas fa-info-circle mr-2"></i> No player progress data available yet.
                </p>
            `;
            return;
        }

        // Process all progress data
        const allProgress = [];
        progressSnapshot.forEach((doc) => {
            const progress = doc.data();
            const userId = doc.id;
            
            // Count completed quests
            let mainQuestsCompleted = 0;
            let mainQuestsTotal = 0;
            let sideQuestsCompleted = 0;
            let sideQuestsTotal = 0;
            
            const mainQuests = [];
            const sideQuests = [];
            
            // Check completedMainQuests
            if (progress.completedMainQuests && Array.isArray(progress.completedMainQuests)) {
                progress.completedMainQuests.forEach(quest => {
                    mainQuestsTotal++;
                    if (quest.isCompleted) mainQuestsCompleted++;
                    mainQuests.push(quest);
                });
            }
            
            // Check completedSideQuests
            if (progress.completedSideQuests && Array.isArray(progress.completedSideQuests)) {
                progress.completedSideQuests.forEach(quest => {
                    sideQuestsTotal++;
                    if (quest.isCompleted) sideQuestsCompleted++;
                    sideQuests.push(quest);
                });
            }

            const totalQuests = mainQuestsTotal + sideQuestsTotal;
            const totalCompleted = mainQuestsCompleted + sideQuestsCompleted;
            const progressPercentage = totalQuests > 0 ? Math.round((totalCompleted / totalQuests) * 100) : 0;
            
            allProgress.push({
                userId,
                userInfo: userMap[userId] || { name: 'Unknown Player', email: '', username: '' },
                progressPercentage,
                mainQuestsCompleted,
                mainQuestsTotal,
                sideQuestsCompleted,
                sideQuestsTotal,
                totalCompleted,
                totalQuests,
                mainQuests,
                sideQuests,
                game: progress.game || 'N/A'
            });
        });

        // Sort by progress percentage (highest first)
        allProgress.sort((a, b) => b.progressPercentage - a.progressPercentage);

        if (allProgress.length === 0) {
            rosterList.innerHTML = `
                <p class="text-sm text-accent-light/60 text-center p-4">
                    <i class="fas fa-info-circle mr-2"></i> No progress data available yet.
                </p>
            `;
            return;
        }

        rosterList.innerHTML = '';

        // Create expandable cards for each player
        allProgress.forEach((player, index) => {
            const card = document.createElement('div');
            card.className = 'bg-secondary-dark/70 rounded-lg border border-accent-cyan/20 overflow-hidden';
            
            const progressColor = player.progressPercentage >= 75 ? 'bg-green-500' : 
                                 player.progressPercentage >= 50 ? 'bg-yellow-500' : 
                                 player.progressPercentage >= 25 ? 'bg-orange-500' : 'bg-red-500';
            
            card.innerHTML = `
                <div class="p-4 cursor-pointer hover:bg-secondary-dark/50 transition" onclick="toggleDetails('player-${index}')">
                    <div class="flex justify-between items-start mb-3">
                        <div class="flex-1">
                            <h4 class="text-xl font-comic text-accent-cyan mb-1">
                                <i class="fas fa-user-circle mr-2"></i>${player.userInfo.name}
                            </h4>
                            <p class="text-sm text-accent-light/70">
                                ${player.userInfo.email ? `<i class="fas fa-envelope mr-1"></i>${player.userInfo.email}` : ''}
                            </p>
                        </div>
                        <div class="text-right">
                            <div class="text-3xl font-bold text-accent-cyan">${player.progressPercentage}%</div>
                            <div class="text-xs text-accent-light/60">${player.totalCompleted}/${player.totalQuests} quests</div>
                        </div>
                    </div>
                    
                    <!-- Progress Bar -->
                    <div class="w-full bg-primary-dark/60 rounded-full h-3 mb-2">
                        <div class="${progressColor} h-3 rounded-full transition-all" style="width: ${player.progressPercentage}%;"></div>
                    </div>
                    
                    <div class="flex justify-between text-xs text-accent-light/80">
                        <span><i class="fas fa-tasks mr-1"></i>Main: ${player.mainQuestsCompleted}/${player.mainQuestsTotal}</span>
                        <span><i class="fas fa-list-check mr-1"></i>Side: ${player.sideQuestsCompleted}/${player.sideQuestsTotal}</span>
                        <span class="text-accent-cyan"><i class="fas fa-chevron-down mr-1"></i>Details</span>
                    </div>
                </div>
                
                <!-- Expandable Details Section -->
                <div id="player-${index}" class="hidden border-t border-accent-cyan/20 p-4 bg-primary-dark/40">
                    <div class="grid md:grid-cols-2 gap-4">
                        <!-- Main Quests -->
                        <div>
                            <h5 class="text-lg font-comic text-yellow-400 mb-3">
                                <i class="fas fa-star mr-2"></i>Main Quests
                            </h5>
                            ${player.mainQuests.length > 0 ? `
                                <ul class="space-y-2">
                                    ${player.mainQuests.map(quest => `
                                        <li class="flex items-start gap-2 text-sm">
                                            <i class="fas ${quest.isCompleted ? 'fa-check-circle text-green-400' : 'fa-circle text-gray-500'} mt-1"></i>
                                            <span class="text-accent-light/80">
                                                ${quest.questID || 'Unknown Quest'}
                                                ${quest.isCompleted ? '<span class="text-green-400 ml-2">✓</span>' : ''}
                                            </span>
                                        </li>
                                    `).join('')}
                                </ul>
                            ` : '<p class="text-sm text-accent-light/60">No main quests recorded</p>'}
                        </div>
                        
                        <!-- Side Quests -->
                        <div>
                            <h5 class="text-lg font-comic text-blue-400 mb-3">
                                <i class="fas fa-list-ul mr-2"></i>Side Quests
                            </h5>
                            ${player.sideQuests.length > 0 ? `
                                <ul class="space-y-2">
                                    ${player.sideQuests.map(quest => `
                                        <li class="flex items-start gap-2 text-sm">
                                            <i class="fas ${quest.isCompleted ? 'fa-check-circle text-green-400' : 'fa-circle text-gray-500'} mt-1"></i>
                                            <span class="text-accent-light/80">
                                                ${quest.questID || 'Unknown Quest'}
                                                ${quest.isCompleted ? '<span class="text-green-400 ml-2">✓</span>' : ''}
                                            </span>
                                        </li>
                                    `).join('')}
                                </ul>
                            ` : '<p class="text-sm text-accent-light/60">No side quests recorded</p>'}
                        </div>
                    </div>
                    
                    <div class="mt-4 pt-4 border-t border-accent-cyan/10">
                        <p class="text-sm text-accent-light/60">
                            <i class="fas fa-gamepad mr-2"></i>Game: <span class="text-accent-cyan">${player.game}</span>
                        </p>
                    </div>
                </div>
            `;
            
            rosterList.appendChild(card);
        });

    } catch (error) {
        console.error('Error loading player progress:', error);
        rosterList.innerHTML = `
            <p class="text-sm text-red-400 text-center p-4">
                <i class="fas fa-exclamation-triangle mr-2"></i> Error loading player data: ${error.message}
            </p>
        `;
    }
}

// Toggle details visibility
window.toggleDetails = function(id) {
    const detailsSection = document.getElementById(id);
    if (detailsSection) {
        detailsSection.classList.toggle('hidden');
    }
};

document.addEventListener("DOMContentLoaded", () => {
    loadAllPlayerProgress();

    // Logout button handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            
            if (confirm('Are you sure you want to logout?')) {
                await logoutUser();
            }
        });
    }
});
