import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProfilePage() {
  const { getToken } = useAuth();
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api
      .profile(getToken)
      .then((data) => setProfile(data.profile))
      .catch((err) => setMessage(err.message));
  }, [getToken]);

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    try {
      const data = await api.updateProfile(profile, getToken);
      setProfile(data.profile);
      setMessage("Profile saved.");
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (!profile) {
    return <main className="page-shell">{message || "Loading profile..."}</main>;
  }

  return (
    <main className="page-shell profile-page">
      <div className="page-title">
        <p className="eyebrow">Account center</p>
        <h1>Profile</h1>
      </div>
      <section className="profile-summary">
        <div>
          <p className="muted">Signed in as</p>
          <h2>{profile.displayName}</h2>
          <p>{profile.email}</p>
        </div>
        <div className="profile-stats">
          <span>{profile.favoriteCount} favorites</span>
          <span>{profile.reviewCount} reviews</span>
        </div>
      </section>
      <form className="settings-form" onSubmit={submit}>
        <label className="field">
          <span>Display name</span>
          <input
            value={profile.displayName}
            onChange={(event) => setProfile({ ...profile, displayName: event.target.value })}
          />
        </label>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={profile.alertFavorites}
            onChange={(event) => setProfile({ ...profile, alertFavorites: event.target.checked })}
          />
          Favorite list alerts
        </label>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={profile.alertReleases}
            onChange={(event) => setProfile({ ...profile, alertReleases: event.target.checked })}
          />
          Upcoming release alerts
        </label>
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={profile.alertReviews}
            onChange={(event) => setProfile({ ...profile, alertReviews: event.target.checked })}
          />
          Review activity alerts
        </label>
        {message && <p className="notice">{message}</p>}
        <button className="primary-button" type="submit">
          <Save size={18} />
          Save profile
        </button>
      </form>
    </main>
  );
}
