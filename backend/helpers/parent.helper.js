const parseId = (value) => Number.parseInt(value, 10);

export const createParent = async (req, res) => {
  const db = req.db;
  const fullName = String(req.body.full_name || '').trim();
  const contact = String(req.body.contact || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();

  if (!fullName || !contact || !email) {
    return res.status(400).json({ error: 'Name, contact and email are required' });
  }

  try {
    const parent = await db.parent.create({
      data: {
        full_name: fullName,
        contact,
        email,
      },
    });

    return res.status(201).json(parent);
  } catch (error) {
    console.error('Create parent error:', error);
    return res.status(500).json({ error: 'Server error while creating parent' });
  }
};

export const editParent = async (req, res) => {
  const db = req.db;
  const parentId = parseId(req.params.id);
  if (!parentId) {
    return res.status(400).json({ error: 'Invalid parent ID' });
  }

  const updates = {};
  if (req.body.full_name !== undefined) updates.full_name = String(req.body.full_name).trim();
  if (req.body.contact !== undefined) updates.contact = String(req.body.contact).trim();
  if (req.body.email !== undefined) updates.email = String(req.body.email).trim().toLowerCase();

  try {
    const parent = await db.parent.update({
      where: { parent_id: parentId },
      data: updates,
    });

    return res.json(parent);
  } catch (error) {
    console.error('Edit parent error:', error);
    return res.status(500).json({ error: 'Server error while editing parent' });
  }
};

export const deleteParent = async (req, res) => {
  const db = req.db;
  const parentId = parseId(req.params.id);
  if (!parentId) {
    return res.status(400).json({ error: 'Invalid parent ID' });
  }

  try {
    await db.parent.delete({ where: { parent_id: parentId } });
    return res.json({ message: 'Parent deleted' });
  } catch (error) {
    console.error('Delete parent error:', error);
    return res.status(500).json({ error: 'Server error while deleting parent' });
  }
};

export const getAllParents = async (req, res) => {
  const db = req.db;
  try {
    const parents = await db.parent.findMany({
      orderBy: { full_name: 'asc' },
    });
    return res.json(parents);
  } catch (error) {
    console.error('Get all parents error:', error);
    return res.status(500).json({ error: 'Server error while fetching parents' });
  }
};

export const getParentById = async (req, res) => {
  const db = req.db;
  const parentId = parseId(req.params.id);
  if (!parentId) {
    return res.status(400).json({ error: 'Invalid parent ID' });
  }

  try {
    const parent = await db.parent.findUnique({ where: { parent_id: parentId } });
    if (!parent) {
      return res.status(404).json({ error: 'Parent not found' });
    }
    return res.json(parent);
  } catch (error) {
    console.error('Get parent by id error:', error);
    return res.status(500).json({ error: 'Server error while fetching parent' });
  }
};

export const searchParents = async (req, res) => {
  const db = req.db;
  const name = String(req.query.name || '').trim();
  const contact = String(req.query.contact || '').trim();
  const email = String(req.query.email || '').trim();

  if (!name && !contact && !email) {
    return res.status(400).json({ error: 'No search parameters provided' });
  }

  const where = {};
  if (name) where.full_name = { contains: name };
  if (contact) where.contact = { contains: contact };
  if (email) where.email = { contains: email };

  try {
    const parents = await db.parent.findMany({
      where,
      orderBy: { full_name: 'asc' },
    });
    return res.json(parents);
  } catch (error) {
    console.error('Search parents error:', error);
    return res.status(500).json({ error: 'Server error while searching parents' });
  }
};
