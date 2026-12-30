import { RequestError, email, flag, interval, link, number, requireRow, text, unsupported } from './fields.mjs'

const deleteSql = {
  categories: 'DELETE FROM lh_catalog.categories WHERE id=$1 RETURNING id',
  topics: 'DELETE FROM lh_catalog.topics WHERE id=$1 RETURNING id',
  notifications: 'DELETE FROM lh_notifications.notifications WHERE id=$1 RETURNING id',
  coupons: 'DELETE FROM lh_orders.coupons WHERE code=$1 RETURNING code',
}

export async function writeAdmin(tx, { page, id, values: v, deleting }) {
  const run = async (sql, params) => requireRow(await tx.query(sql, params))
  if (deleting) {
    if (!Object.hasOwn(deleteSql, page)) unsupported()
    return run(deleteSql[page], [id])
  }
  switch (page) {
    case 'users': {
      const account = id
        ? await run('UPDATE lh_auth.accounts SET email=$2,status=$3 WHERE id=$1 RETURNING id', [id,email(v.email),text(v.status)])
        : await run('INSERT INTO lh_auth.accounts (email,status) VALUES ($1,$2) RETURNING id', [email(v.email),text(v.status)])
      await tx.query(`INSERT INTO lh_users.profiles (id,full_name) VALUES ($1,$2)
        ON CONFLICT (id) DO UPDATE SET full_name=excluded.full_name`, [account.id,text(v.name)])
      const roles = [...new Set(text(v.role).split(','))]
      if (roles.some(r => !['student','instructor','admin'].includes(r))) throw new RequestError('Vai trò không hợp lệ.')
      if (!roles.includes('instructor') && id) {
        const result = await tx.query('SELECT id FROM lh_users.instructors WHERE id=$1',[id])
        if (result.rows.length) throw new RequestError('Tài khoản có hồ sơ giảng viên. Vui lòng giữ vai trò giảng viên.')
      }
      await tx.query('DELETE FROM lh_auth.account_roles WHERE account_id=$1', [account.id])
      for (const role of roles) await tx.query('INSERT INTO lh_auth.account_roles VALUES ($1,$2)', [account.id,role])
      if (roles.includes('instructor')) {
        await tx.query('INSERT INTO lh_users.instructors (id) VALUES ($1) ON CONFLICT DO NOTHING', [account.id])
      }
      return
    }
    case 'instructors':
      if (!id) unsupported()
      return run('UPDATE lh_users.instructors SET status=$2,qualifications=$3 WHERE id=$1 RETURNING id',
        [id,text(v.status),text(v.qualifications,true)])
    case 'courses':
      if (!id) unsupported()
      return run('UPDATE lh_catalog.courses SET status=$2 WHERE id=$1 RETURNING id', [id,text(v.status)])
    case 'categories':
      return id
        ? run('UPDATE lh_catalog.categories SET name=$2 WHERE id=$1 RETURNING id',[id,text(v.name)])
        : run('INSERT INTO lh_catalog.categories (name) VALUES ($1) RETURNING id',[text(v.name)])
    case 'topics': {
      const fields = [text(v.name),number(v.categoryId,1)]
      return id
        ? run('UPDATE lh_catalog.topics SET name=$1,category_id=$2 WHERE id=$3 RETURNING id',[...fields,id])
        : run('INSERT INTO lh_catalog.topics (name,category_id) VALUES ($1,$2) RETURNING id',fields)
    }
    case 'classes':
      if (!id) unsupported()
      return run('UPDATE lh_live.classes SET status=$2 WHERE id=$1 RETURNING id',[id,text(v.status)])
    case 'coupons': {
      const code = id || text(v.name).toUpperCase()
      if (!/^[A-Z0-9_-]+$/.test(code)) throw new RequestError('Mã chỉ gồm chữ cái A–Z, số, dấu - và _.')
      const fields = [code,number(v.discount,1,100),...interval(v),flag(v.enabled)]
      return run(id
        ? 'UPDATE lh_orders.coupons SET percent_off=$2,starts_at=$3,ends_at=$4,enabled=$5 WHERE code=$1 RETURNING code'
        : 'INSERT INTO lh_orders.coupons (code,percent_off,starts_at,ends_at,enabled) VALUES ($1,$2,$3,$4,$5) RETURNING code',fields)
    }
    case 'notifications': {
      const fields = [text(v.name),text(v.content),link(v.link)]
      return id
        ? run('UPDATE lh_notifications.notifications SET title=$1,body=$2,action_url=$3 WHERE id=$4 RETURNING id',[...fields,id])
        : run('INSERT INTO lh_notifications.notifications (title,body,action_url,recipient_id) VALUES ($1,$2,$3,$4) RETURNING id',
          [...fields,text(v.recipientId)])
    }
    case 'settings':
      if (id !== 'platform') unsupported()
      return tx.query(`INSERT INTO lh_meta.platform_settings (name,title,support_email,description)
        VALUES ($1,$2,$3,$4) ON CONFLICT (singleton) DO UPDATE
        SET name=excluded.name,title=excluded.title,support_email=excluded.support_email,description=excluded.description`,
        [text(v.name),text(v.title),email(v.email),text(v.description,true) || ''])
    default: unsupported()
  }
}
