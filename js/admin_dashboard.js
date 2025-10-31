import { db, auth } from './firebase-config.js';
import { collection, query, orderBy, limit, getDocs, doc, getDoc, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { logoutUser } from './auth.js';

function fetchAndDisplayCrystals(userId) {
    console.log('Setting up crystal listener for user:', userId);
    
    const walletElement = document.getElementById('gameWallet');
    console.log('Wallet element found:', walletElement);
    
    if (!walletElement) {
        console.error('Game wallet element not found!');
        return;
    }

    walletElement.textContent = '...';
    
    try {
        const userDocRef = doc(db, 'users', userId);
        console.log('User doc reference created:', userDocRef.path);
        
        const unsubscribe = onSnapshot(userDocRef, 
            {
                includeMetadataChanges: true
            },
            (docSnapshot) => {
                console.log('Snapshot received');
                console.log('Document exists:', docSnapshot.exists());
                console.log('From cache:', docSnapshot.metadata.fromCache);
                console.log('Has pending writes:', docSnapshot.metadata.hasPendingWrites);
                
                if (docSnapshot.exists()) {
                    const userData = docSnapshot.data();
                    console.log('Full user data:', JSON.stringify(userData, null, 2));
                    console.log('Crystals field type:', typeof userData.crystals);
                    console.log('Crystals field value:', userData.crystals);
                    
                    const crystals = userData.crystals !== undefined ? userData.crystals : 0;
                    
                    console.log('Final crystals value to display:', crystals);
                    
                    if (walletElement) {
                        walletElement.style.transition = 'all 0.3s ease';
                        walletElement.style.transform = 'scale(1.3)';
                        walletElement.textContent = crystals;
                        
                        setTimeout(() => {
                            walletElement.style.transform = 'scale(1)';
                        }, 300);
                    }
                    
                    console.log('User crystals updated on page:', crystals);
                } else {
                    console.error('No user document found for ID:', userId);
                    walletElement.textContent = '0';
                }
            }, 
            (error) => {
                console.error('Error in snapshot listener:', error);
                console.error('Error code:', error.code);
                console.error('Error message:', error.message);
                walletElement.textContent = 'Error';
            }
        );

        return unsubscribe;
    } catch (error) {
        console.error('Error setting up crystal listener:', error);
        walletElement.textContent = 'Error';
    }
}

// --- Load Top 3 Leaderboard ---
async function loadTopLeaderboard() {
    const leaderboardContainer = document.getElementById("topLeaderboard");
    if (!leaderboardContainer) return;

    try {
        leaderboardContainer.innerHTML = `
            <li class="flex justify-center items-center p-2 text-accent-light/60">
                <i class="fas fa-spinner fa-spin mr-2"></i> Loading...
            </li>
        `;

        const leaderboardRef = collection(db, 'leaderboards');
        const q = query(leaderboardRef, orderBy('totalTime', 'desc'), limit(3));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            leaderboardContainer.innerHTML = `
                <li class="flex justify-center items-center p-2 text-accent-light/60">
                    No leaderboard data available yet.
                </li>
            `;
            return;
        }

        leaderboardContainer.innerHTML = '';
        let rank = 1;

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const li = document.createElement('li');
            
            let bgClass = 'bg-secondary-dark/70';
            let iconClass = 'fas fa-star';
            let textColor = 'text-gray-400';
            
            if (rank === 1) {
                bgClass = 'bg-green-900/50';
                iconClass = 'fas fa-crown';
                textColor = 'text-green-400';
            } else if (rank === 2) {
                iconClass = 'fas fa-medal';
                textColor = 'text-yellow-400';
            }
            
            li.className = `flex justify-between items-center p-2 rounded-md ${bgClass}`;
            li.innerHTML = `
                <span class="font-comic">${data.username || 'Unknown'}</span>
                <span class="font-bold ${textColor}">
                    <i class="${iconClass} mr-1"></i> #${rank}
                </span>
            `;
            leaderboardContainer.appendChild(li);
            rank++;
        });
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        leaderboardContainer.innerHTML = `
            <li class="flex justify-center items-center p-2 text-red-400">
                <i class="fas fa-exclamation-triangle mr-2"></i> Error loading leaderboard
            </li>
        `;
    }
}

// --- Load Player Progress from Firebase ---
async function loadPlayerProgress() {
    const chartContainer = document.getElementById("playerProgressChart");
    if (!chartContainer) return;
    
    try {
        chartContainer.innerHTML = `
            <div class="flex justify-center items-center h-full text-accent-light/60">
                <i class="fas fa-spinner fa-spin mr-2"></i> Loading progress...
            </div>
        `;

        // Fetch progress data
        const progressRef = collection(db, 'progress');
        const progressSnapshot = await getDocs(progressRef);

        // Fetch users data to get names
        const usersRef = collection(db, 'users');
        const usersSnapshot = await getDocs(usersRef);

        // Create a map of user IDs to names
        const userMap = {};
        usersSnapshot.forEach((doc) => {
            const user = doc.data();
            let displayName = user.username || 'Unknown';
            if (user.firstname || user.lastname) {
                displayName = `${user.firstname || ''} ${user.lastname || ''}`.trim();
            }
            userMap[doc.id] = displayName;
        });

        if (progressSnapshot.empty) {
            chartContainer.innerHTML = `
                <div class="flex justify-center items-center h-full text-accent-light/60">
                    <i class="fas fa-info-circle mr-2"></i> No progress data available yet.
                </div>
            `;
            return;
        }

        // Calculate progress percentage for each user
        const progressData = [];
        progressSnapshot.forEach((doc) => {
            const progress = doc.data();
            const userId = doc.id;
            
            // Count completed quests
            let completedCount = 0;
            let totalCount = 0;
            
            // Check completedMainQuests
            if (progress.completedMainQuests && Array.isArray(progress.completedMainQuests)) {
                progress.completedMainQuests.forEach(quest => {
                    totalCount++;
                    if (quest.isCompleted) completedCount++;
                });
            }
            
            // Check completedSideQuests
            if (progress.completedSideQuests && Array.isArray(progress.completedSideQuests)) {
                progress.completedSideQuests.forEach(quest => {
                    totalCount++;
                    if (quest.isCompleted) completedCount++;
                });
            }

            const progressPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
            
            progressData.push({
                name: userMap[userId] || 'Unknown Player',
                progress: progressPercentage,
                completed: completedCount,
                total: totalCount
            });
        });

        // Sort by progress percentage (highest first) and limit to top 3
        progressData.sort((a, b) => b.progress - a.progress);
        const topPlayers = progressData.slice(0, 3);

        if (topPlayers.length === 0) {
            chartContainer.innerHTML = `
                <div class="flex justify-center items-center h-full text-accent-light/60">
                    <i class="fas fa-info-circle mr-2"></i> No progress data available yet.
                </div>
            `;
            return;
        }

        chartContainer.innerHTML = "";

        topPlayers.forEach(player => {
            const bar = document.createElement("div");
            bar.className = "w-full mb-2";
            bar.innerHTML = `
                <div class="flex justify-between text-xs text-accent-light/80 mb-1">
                    <span>${player.name}</span>
                    <span>${player.progress}% (${player.completed}/${player.total})</span>
                </div>
                <div class="w-full bg-sky-900/40 rounded-full h-2">
                    <div class="bg-sky-400 h-2 rounded-full transition-all" style="width: ${player.progress}%;"></div>
                </div>
            `;
            chartContainer.appendChild(bar);
        });
    } catch (error) {
        console.error('Error loading player progress:', error);
        chartContainer.innerHTML = `
            <div class="flex justify-center items-center h-full text-red-400">
                <i class="fas fa-exclamation-triangle mr-2"></i> Error loading progress
            </div>
        `;
    }
}

// --- Load Total Users from Firebase ---
async function loadTotalUsers() {
    const userList = document.getElementById("totalUserList");
    if (!userList) return;
    
    try {
        userList.innerHTML = `
            <div class="col-span-full flex justify-center items-center p-4 text-accent-light/60">
                <i class="fas fa-spinner fa-spin mr-2"></i> Loading users...
            </div>
        `;

        const usersRef = collection(db, 'users');
        const querySnapshot = await getDocs(usersRef);

        if (querySnapshot.empty) {
            userList.innerHTML = `
                <div class="col-span-full flex justify-center items-center p-4 text-accent-light/60">
                    <i class="fas fa-info-circle mr-2"></i> No users found.
                </div>
            `;
            return;
        }

        userList.innerHTML = '';

        querySnapshot.forEach((doc) => {
            const user = doc.data();
            const card = document.createElement("div");
            card.className =
                "p-3 rounded-lg bg-white/40 border border-sky-200 hover:bg-white/60 transition shadow-md";
            
            let displayName = user.username || 'Unknown User';
            if (user.firstname || user.lastname) {
                displayName = `${user.firstname || ''} ${user.lastname || ''}`.trim();
            }
            
            card.innerHTML = `
                <div class="flex items-center justify-between">
                    <div>
                        <p class="font-semibold text-sky-900 text-lg">${displayName}</p>
                        <p class="text-sky-800 text-sm">
                            ${user.age ? `Age: ${user.age}` : ''}
                            ${user.email ? `<br><span class="text-xs">${user.email}</span>` : ''}
                        </p>
                    </div>
                    <i class="fas fa-user text-sky-600 text-2xl"></i>
                </div>
            `;
            userList.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading users:', error);
        userList.innerHTML = `
            <div class="col-span-full flex justify-center items-center p-4 text-red-400">
                <i class="fas fa-exclamation-triangle mr-2"></i> Error loading users: ${error.message}
            </div>
        `;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    console.log('DOM Content Loaded');
    console.log('Firebase auth object:', auth);
    console.log('Firebase db object:', db);
    
    const welcome = document.getElementById("userWelcome");
    const chart = document.getElementById("playerProgressChart");
    const userList = document.getElementById("totalUserList");
    const topLeaderboard = document.getElementById("topLeaderboard");
    const gameWallet = document.getElementById("gameWallet");
    
    console.log('Game wallet element on load:', gameWallet);
    
    // Test: Check current user immediately
    console.log('Current user (immediate):', auth.currentUser);
    
    // Listen for auth state changes and fetch crystals
    onAuthStateChanged(auth, (user) => {
        console.log('Auth state changed, user:', user);
        if (user) {
            console.log('User ID:', user.uid);
            console.log('User email:', user.email);
            
            // Test: Try to fetch user document directly
            const testDocRef = doc(db, 'users', user.uid);
            getDoc(testDocRef).then(docSnap => {
                console.log('Direct fetch - Document exists:', docSnap.exists());
                if (docSnap.exists()) {
                    console.log('Direct fetch - Document data:', docSnap.data());
                } else {
                    console.error('Direct fetch - Document does not exist for user:', user.uid);
                }
            }).catch(err => {
                console.error('Direct fetch error:', err);
            });
            
            // Use setTimeout to ensure DOM is ready
            setTimeout(() => {
                fetchAndDisplayCrystals(user.uid);
            }, 100);
        } else {
            console.log('No user logged in, redirecting...');
            window.location.href = '../views/login.html';
        }
    });
    
    if (chart) loadPlayerProgress();
    if (userList) loadTotalUsers();
    if (topLeaderboard) loadTopLeaderboard();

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
