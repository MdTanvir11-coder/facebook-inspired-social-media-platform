import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const AVATAR = (seed) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
const COVER = (seed) => `https://picsum.photos/seed/${encodeURIComponent(seed)}/1200/400`;

async function main() {
  const client = await pool.connect();
  try {
    const { rows: existing } = await client.query("select count(*)::int as c from users");
    if (existing[0].c > 0) {
      console.log("Seed skipped: users already exist.");
      return;
    }

    console.log("Seeding demo data...");
    const passwordHash = await bcrypt.hash("password123", 10);

    const demoUsers = [
      { name: "Admin User", email: "admin@socialverse.dev", role: "admin", bio: "Platform administrator." },
      { name: "Ava Martinez", email: "ava@socialverse.dev", bio: "Photographer & coffee addict ☕📷" },
      { name: "Liam Chen", email: "liam@socialverse.dev", bio: "Full-stack developer building cool things." },
      { name: "Sophia Patel", email: "sophia@socialverse.dev", bio: "Travel blogger ✈️ 32 countries and counting." },
      { name: "Noah Williams", email: "noah@socialverse.dev", bio: "Fitness coach 💪 Helping you reach your goals." },
      { name: "Emma Johnson", email: "emma@socialverse.dev", bio: "Digital artist & illustrator 🎨" },
      { name: "Oliver Brown", email: "oliver@socialverse.dev", bio: "Music producer 🎧 Beats & vibes." },
      { name: "Mia Garcia", email: "mia@socialverse.dev", bio: "Foodie 🍜 Chef in training." },
    ];

    const userIds = [];
    for (const u of demoUsers) {
      const { rows } = await client.query(
        `insert into users (name, email, password_hash, avatar_url, cover_url, bio, work, education, location, role)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) returning id`,
        [
          u.name,
          u.email,
          passwordHash,
          AVATAR(u.name),
          COVER(u.name),
          u.bio,
          "SocialVerse Inc.",
          "State University",
          "San Francisco, CA",
          u.role || "user",
        ],
      );
      userIds.push(rows[0].id);
    }

    const [adminId, avaId, liamId, sophiaId, noahId, emmaId, oliverId, miaId] = userIds;

    // Friendships
    const friendPairs = [
      [avaId, liamId, "accepted"],
      [avaId, sophiaId, "accepted"],
      [liamId, noahId, "accepted"],
      [sophiaId, emmaId, "accepted"],
      [avaId, oliverId, "pending"],
      [miaId, avaId, "pending"],
      [liamId, sophiaId, "accepted"],
    ];
    for (const [reqId, addId, status] of friendPairs) {
      await client.query(
        `insert into friendships (requester_id, addressee_id, status) values ($1,$2,$3)`,
        [reqId, addId, status],
      );
    }

    // Posts
    const postSeeds = [
      { authorId: avaId, content: "Golden hour at the pier 🌅 nothing beats this view!", images: [COVER("pier-sunset")] },
      { authorId: liamId, content: "Shipped a huge update to our app today 🚀 Feeling great about this release.", images: [] },
      { authorId: sophiaId, content: "Exploring the streets of Kyoto 🇯🇵 This city has my whole heart.", images: [COVER("kyoto1"), COVER("kyoto2")] },
      { authorId: noahId, content: "5AM workouts hit different 💪 Who else is grinding this morning?", images: [] },
      { authorId: emmaId, content: "New digital painting finished after 20 hours of work 🎨", images: [COVER("art1")] },
      { authorId: oliverId, content: "Dropping a new track this Friday 🎧 Stay tuned!", images: [] },
      { authorId: miaId, content: "Homemade ramen night 🍜 recipe in comments!", images: [COVER("ramen")] },
      { authorId: avaId, content: "Feeling grateful today.", feeling: "😊 grateful", images: [] },
      { authorId: liamId, content: "", backgroundColor: "linear-gradient(135deg,#667eea,#764ba2)", contentOverride: "Just hit 10 years as a software engineer! Time flies 🎉" },
    ];

    const postIds = [];
    for (const p of postSeeds) {
      const { rows } = await client.query(
        `insert into posts (author_id, content, images, background_color, feeling, privacy, is_sponsored)
         values ($1,$2,$3,$4,$5,'public',$6) returning id`,
        [
          p.authorId,
          p.contentOverride || p.content,
          JSON.stringify(p.images || []),
          p.backgroundColor || "",
          p.feeling || "",
          Math.random() < 0.1,
        ],
      );
      postIds.push(rows[0].id);
    }

    // Reactions & comments
    const reactionTypes = ["like", "love", "haha", "wow", "care", "sad", "angry"];
    for (const postId of postIds) {
      const reactors = userIds.filter(() => Math.random() > 0.4);
      for (const uid of reactors) {
        const type = reactionTypes[Math.floor(Math.random() * reactionTypes.length)];
        await client.query(
          `insert into reactions (post_id, user_id, type) values ($1,$2,$3) on conflict do nothing`,
          [postId, uid, type],
        );
      }
      if (Math.random() > 0.3) {
        await client.query(`insert into comments (post_id, user_id, content) values ($1,$2,$3)`, [
          postId,
          userIds[Math.floor(Math.random() * userIds.length)],
          "This is amazing! Love it 🔥",
        ]);
        await client.query(`insert into comments (post_id, user_id, content) values ($1,$2,$3)`, [
          postId,
          userIds[Math.floor(Math.random() * userIds.length)],
          "Totally agree with this!",
        ]);
      }
    }

    // Stories
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    for (const uid of [avaId, liamId, sophiaId, noahId, emmaId]) {
      await client.query(
        `insert into stories (user_id, media_url, caption, background_color, expires_at) values ($1,$2,$3,$4,$5)`,
        [uid, "", "Living my best life ✨", "linear-gradient(135deg,#f093fb,#f5576c)", expires],
      );
    }

    // Groups
    const groupSeeds = [
      { name: "Next.js Developers", description: "A community for Next.js & React developers.", owner: liamId },
      { name: "World Travelers", description: "Share your travel stories and tips.", owner: sophiaId },
      { name: "Home Cooking Club", description: "Recipes, tips and food photography.", owner: miaId },
    ];
    for (const g of groupSeeds) {
      const { rows } = await client.query(
        `insert into groups (name, description, cover_url, privacy, owner_id) values ($1,$2,$3,'public',$4) returning id`,
        [g.name, g.description, COVER(g.name), g.owner],
      );
      const groupId = rows[0].id;
      await client.query(`insert into group_members (group_id, user_id, role) values ($1,$2,'admin')`, [groupId, g.owner]);
      for (const uid of userIds.filter((id) => id !== g.owner && Math.random() > 0.5)) {
        await client.query(`insert into group_members (group_id, user_id, role) values ($1,$2,'member') on conflict do nothing`, [groupId, uid]);
      }
    }

    // Pages
    const pageSeeds = [
      { name: "SocialVerse News", category: "Media", owner: adminId },
      { name: "Fit With Noah", category: "Fitness Coach", owner: noahId },
      { name: "Emma's Art Studio", category: "Artist", owner: emmaId },
    ];
    for (const p of pageSeeds) {
      const { rows } = await client.query(
        `insert into pages (name, category, description, cover_url, avatar_url, owner_id) values ($1,$2,$3,$4,$5,$6) returning id`,
        [p.name, p.category, `Official page of ${p.name}`, COVER(p.name), AVATAR(p.name), p.owner],
      );
      await client.query(`insert into page_followers (page_id, user_id) values ($1,$2)`, [rows[0].id, p.owner]);
    }

    // Marketplace listings
    const listingSeeds = [
      { title: "Mountain Bike - Barely Used", price: 320, category: "Sporting Goods", seller: liamId },
      { title: "Vintage Leather Sofa", price: 450, category: "Furniture", seller: avaId },
      { title: "MacBook Pro 2022", price: 1450, category: "Electronics", seller: oliverId },
      { title: "Canon EOS R6 Camera", price: 1600, category: "Electronics", seller: sophiaId },
      { title: "Acoustic Guitar", price: 180, category: "Musical Instruments", seller: emmaId },
      { title: "Dining Table Set", price: 260, category: "Furniture", seller: miaId },
    ];
    for (const l of listingSeeds) {
      await client.query(
        `insert into listings (seller_id, title, description, price, category, image_url, location) values ($1,$2,$3,$4,$5,$6,$7)`,
        [l.seller, l.title, `${l.title} in great condition. Message me for details.`, l.price, l.category, COVER(l.title), "San Francisco, CA"],
      );
    }

    // Videos
    const videoSeeds = [
      { title: "Sunset Timelapse in 4K", isShort: false, uploader: avaId },
      { title: "Quick Pasta Recipe", isShort: true, uploader: miaId },
      { title: "Morning Workout Routine", isShort: true, uploader: noahId },
      { title: "Kyoto Travel Vlog", isShort: false, uploader: sophiaId },
      { title: "Live: Music Production Session", isShort: false, isLive: true, uploader: oliverId },
    ];
    for (const v of videoSeeds) {
      await client.query(
        `insert into videos (uploader_id, title, description, video_url, thumbnail_url, category, is_short, is_live, views)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        [
          v.uploader,
          v.title,
          `Check out this video: ${v.title}`,
          "",
          COVER(v.title),
          "General",
          !!v.isShort,
          !!v.isLive,
          Math.floor(Math.random() * 50000),
        ],
      );
    }

    // Messenger conversation + messages between admin and Ava
    const { rows: convRows } = await client.query(`insert into conversations (is_group, name) values (false, '') returning id`);
    const convId = convRows[0].id;
    await client.query(`insert into conversation_participants (conversation_id, user_id) values ($1,$2),($1,$3)`, [convId, avaId, liamId]);
    await client.query(`insert into messages (conversation_id, sender_id, content, seen_by) values ($1,$2,$3,$4)`, [
      convId,
      avaId,
      "Hey! Did you see the new update?",
      JSON.stringify([avaId]),
    ]);
    await client.query(`insert into messages (conversation_id, sender_id, content, seen_by) values ($1,$2,$3,$4)`, [
      convId,
      liamId,
      "Yes! It looks amazing 🔥",
      JSON.stringify([liamId]),
    ]);

    console.log("Seed complete. Demo login: ava@socialverse.dev / password123 (admin: admin@socialverse.dev / password123)");
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
