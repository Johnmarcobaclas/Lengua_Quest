import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getFirestore, collection, query, orderBy, limit, getDocs, deleteDoc, doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { logoutUser } from './auth.js';
import config from './config.js';

const firebaseConfig = config.firebase;

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const SEASON_DURATION_MONTHS = 3;

function calculateNextSeasonEnd(startDate) {
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + SEASON_DURATION_MONTHS);
    return endDate;
}

async function getSeasonInfo() {
    const seasonDocRef = doc(db, 'settings', 'currentSeason');
    
    try {
        const seasonDoc = await getDoc(seasonDocRef);
        
        if (seasonDoc.exists()) {
            const data = seasonDoc.data();
            return {
                seasonNumber: data.seasonNumber || 1,
                startDate: data.startDate?.toDate() || new Date(),
                endDate: data.endDate?.toDate() || calculateNextSeasonEnd(new Date()),
                lastReset: data.lastReset?.toDate() || null
            };
        } else {
            const now = new Date();
            const endDate = calculateNextSeasonEnd(now);
            
            const initialSeason = {
                seasonNumber: 1,
                startDate: now,
                endDate: endDate,
                lastReset: null
            };
            
            await setDoc(seasonDocRef, initialSeason);
            return {
                seasonNumber: 1,
                startDate: now,
                endDate: endDate,
                lastReset: null
            };
        }
    } catch (error) {
        console.error('Error getting season info:', error);
        const now = new Date();
        return {
            seasonNumber: 1,
            startDate: now,
            endDate: calculateNextSeasonEnd(now),
            lastReset: null
        };
    }
}

async function updateSeasonInfo(seasonData) {
    const seasonDocRef = doc(db, 'settings', 'currentSeason');
    await setDoc(seasonDocRef, seasonData);
}

async function checkAndAutoResetSeason() {
    const seasonInfo = await getSeasonInfo();
    const now = new Date();
    
    if (now >= seasonInfo.endDate) {
        console.log('Season has expired. Auto-resetting...');
        await resetSeasonAndLeaderboard(true);
        return true;
    }
    return false;
}

async function updateSeasonDisplay() {
    const seasonInfo = await getSeasonInfo();
    const seasonEndElement = document.getElementById('seasonEndDate');
    const seasonNumberElement = document.getElementById('seasonNumber');
    
    if (seasonEndElement) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        seasonEndElement.textContent = seasonInfo.endDate.toLocaleDateString('en-US', options);
    }
    
    if (seasonNumberElement) {
        seasonNumberElement.textContent = `Season ${seasonInfo.seasonNumber}`;
    }
    
    await checkAndAutoResetSeason();
}

async function resetSeasonAndLeaderboard(isAutoReset = false) {
    try {
        const currentSeason = await getSeasonInfo();
        
        const leaderboardRef = collection(db, 'leaderboards');
        const querySnapshot = await getDocs(leaderboardRef);
        
        const deletePromises = [];
        querySnapshot.forEach((document) => {
            deletePromises.push(deleteDoc(doc(db, 'leaderboards', document.id)));
        });
        
        await Promise.all(deletePromises);
        
        const now = new Date();
        const newSeasonData = {
            seasonNumber: currentSeason.seasonNumber + 1,
            startDate: now,
            endDate: calculateNextSeasonEnd(now),
            lastReset: now
        };
        
        await updateSeasonInfo(newSeasonData);
        
        return {
            success: true,
            entriesDeleted: deletePromises.length,
            newSeason: newSeasonData.seasonNumber,
            isAutoReset: isAutoReset
        };
        
    } catch (error) {
        console.error('Error resetting season:', error);
        throw error;
    }
}

async function loadLeaderboard() {
    const leaderboardContainer = document.getElementById("leaderboard");
    if (!leaderboardContainer) return;

    try {
        leaderboardContainer.innerHTML = `
            <li class="flex justify-center items-center p-4 text-accent-light/60">
                <i class="fas fa-spinner fa-spin mr-2"></i> Loading leaderboard data...
            </li>
        `;

        const leaderboardRef = collection(db, 'leaderboards');
        const q = query(leaderboardRef, orderBy('totalTime', 'desc'), limit(5));
        const querySnapshot = await getDocs(q);

        if (querySnapshot.empty) {
            leaderboardContainer.innerHTML = `
                <li class="flex justify-center items-center p-4 text-accent-light/60">
                    <i class="fas fa-info-circle mr-2"></i> No leaderboard data available yet.
                </li>
            `;
            return;
        }

        leaderboardContainer.innerHTML = '';
        let rank = 1;

        querySnapshot.forEach((doc) => {
            const data = doc.data();
            const li = document.createElement('li');
            
            let rankBadge = '';
            let bgClass = 'bg-secondary-dark/70';
            
            if (rank === 1) {
                rankBadge = '<i class="fas fa-crown text-yellow-400 text-2xl"></i>';
                bgClass = 'bg-gradient-to-r from-yellow-900/40 to-yellow-800/30 border-2 border-yellow-500/50';
            } else if (rank === 2) {
                rankBadge = '<i class="fas fa-medal text-gray-300 text-2xl"></i>';
                bgClass = 'bg-gradient-to-r from-gray-700/40 to-gray-600/30 border-2 border-gray-400/50';
            } else if (rank === 3) {
                rankBadge = '<i class="fas fa-medal text-amber-700 text-2xl"></i>';
                bgClass = 'bg-gradient-to-r from-amber-900/40 to-amber-800/30 border-2 border-amber-600/50';
            } else {
                rankBadge = `<span class="text-2xl font-bold text-accent-cyan">#${rank}</span>`;
            }
            
            li.className = `flex justify-between items-center p-4 rounded-lg ${bgClass} hover:scale-[1.02] transition-transform`;
            li.innerHTML = `
                <div class="flex items-center gap-4">
                    <div class="w-12 flex justify-center">
                        ${rankBadge}
                    </div>
                    <div>
                        <p class="font-comic text-xl text-accent-light">${data.username || 'Unknown Player'}</p>
                        <p class="text-sm text-accent-light/70">
                            <i class="fas fa-clock mr-1"></i> ${data.totalTime ? data.totalTime.toFixed(2) : '0.00'} seconds
                        </p>
                    </div>
                </div>
                <div class="text-right">
                    <p class="text-3xl font-bold text-accent-cyan">#${rank}</p>
                </div>
            `;
            leaderboardContainer.appendChild(li);
            rank++;
        });
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        leaderboardContainer.innerHTML = `
            <li class="flex justify-center items-center p-4 text-red-400">
                <i class="fas fa-exclamation-triangle mr-2"></i> Error loading leaderboard: ${error.message}
            </li>
        `;
    }
}

async function handleLeaderboardReset() {
    const seasonInfo = await getSeasonInfo();
    
    const confirmed = confirm(
        `⚠️ WARNING: This will end Season ${seasonInfo.seasonNumber} and start a new season!\n\n` +
        'All current leaderboard entries will be permanently deleted.\n\n' +
        'This action cannot be undone. Are you absolutely sure you want to reset?'
    );

    if (!confirmed) return;

    const doubleConfirm = confirm(
        '🔴 FINAL CONFIRMATION\n\n' +
        'You are about to delete all leaderboard data and start a new season.\n' +
        'Please confirm one more time.'
    );

    if (!doubleConfirm) return;

    const resetBtn = document.getElementById('resetLeaderboardBtn');
    const originalText = resetBtn.innerHTML;

    try {
        resetBtn.disabled = true;
        resetBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Resetting Season...';

        const result = await resetSeasonAndLeaderboard(false);

        alert(
            `✅ Success!\n\n` +
            `${result.entriesDeleted} leaderboard entries deleted.\n` +
            `Season ${seasonInfo.seasonNumber} has ended.\n` +
            `Welcome to Season ${result.newSeason}!`
        );
        
        await updateSeasonDisplay();
        await loadLeaderboard();

    } catch (error) {
        console.error('Error resetting season:', error);
        alert('❌ Error resetting season: ' + error.message);
    } finally {
        resetBtn.disabled = false;
        resetBtn.innerHTML = originalText;
    }
}

document.addEventListener("DOMContentLoaded", async () => {
    await updateSeasonDisplay();
    
    await loadLeaderboard();
    
    const resetBtn = document.getElementById('resetLeaderboardBtn');
    if (resetBtn) {
        resetBtn.addEventListener('click', handleLeaderboardReset);
    }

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
