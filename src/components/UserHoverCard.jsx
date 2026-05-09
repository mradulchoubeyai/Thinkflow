// src/components/UserHoverCard.jsx
import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

export default function UserHoverCard({ userId, children }) {
  const [showCard, setShowCard] = useState(false);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [timeoutId, setTimeoutId] = useState(null);

  useEffect(() => {
    if (showCard && !userData && userId) {
      fetchUserProfile();
    }
  }, [showCard, userId]);

  async function fetchUserProfile() {
    setLoading(true);
    const { data } = await supabase
      .rpc('get_user_profile', { user_id_param: userId });
    setUserData(data);
    setLoading(false);
  }

  function handleMouseEnter(e) {
    const rect = e.currentTarget.getBoundingClientRect();
    setPosition({ x: rect.left + 20, y: rect.top - 10 });
    
    const id = setTimeout(() => {
      setShowCard(true);
    }, 500); // 500ms delay like Discord
    setTimeoutId(id);
  }

  function handleMouseLeave() {
    if (timeoutId) clearTimeout(timeoutId);
    setShowCard(false);
  }

  function formatDate(dateString) {
    if (!dateString) return 'Recently';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  function getRoleBadge(role) {
    const roles = {
      admin: { color: 'bg-red-500', text: 'Admin' },
      moderator: { color: 'bg-blue-500', text: 'Mod' },
      member: { color: 'bg-gray-500', text: 'Member' }
    };
    const r = roles[role] || roles.member;
    return <span className={`${r.color} text-white text-xs px-2 py-0.5 rounded-full ml-2`}>{r.text}</span>;
  }

  return (
    <div 
      className="inline-block cursor-pointer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}
      
      {/* Hover Card - Discord Style */}
      {showCard && (
        <div 
          className="fixed z-50 bg-gray-800 rounded-lg shadow-2xl border border-gray-700 w-72 overflow-hidden"
          style={{ 
            top: position.y - 120,
            left: position.x,
            transform: 'translateX(-50%)'
          }}
        >
          {loading ? (
            <div className="p-4 text-center text-gray-400">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mx-auto"></div>
            </div>
          ) : userData ? (
            <>
              {/* Avatar + Banner */}
              <div className="relative">
                <div className="h-16 bg-gradient-to-r from-purple-600 to-blue-600"></div>
                <div className="absolute -bottom-8 left-4">
                  <div className="w-16 h-16 rounded-full border-4 border-gray-800 bg-gray-700 flex items-center justify-center text-2xl overflow-hidden">
                    {userData.avatar_url ? (
                      <img src={userData.avatar_url} alt={userData.display_name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{userData.display_name?.charAt(0).toUpperCase()}</span>
                    )}
                  </div>
                </div>
              </div>
              
              {/* User Info */}
              <div className="pt-12 pb-4 px-4">
                <div className="flex items-center">
                  <h3 className="text-white font-semibold text-lg">{userData.display_name}</h3>
                  {getRoleBadge(userData.role)}
                </div>
                <p className="text-gray-400 text-sm mt-0.5">@{userData.username}</p>
                
                {/* Bio */}
                {userData.bio && (
                  <p className="text-gray-300 text-sm mt-3">{userData.bio}</p>
                )}
                
                {/* Join Date */}
                <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Joined {formatDate(userData.join_date)}</span>
                </div>
                
                {/* Email (only show to admin or self) */}
                {userData.email && (
                  <div className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span>{userData.email}</span>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="p-4 text-center text-gray-400">User not found</div>
          )}
        </div>
      )}
    </div>
  );
}