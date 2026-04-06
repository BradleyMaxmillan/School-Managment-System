
const createPrivilege = (req, res) => {
    // Logic to create a new privilege
    const privilegeData = req.body;
    if (!privilegeData) return res.status(400).send('Invalid privilege data');
    const { privilege_name, actor_id } = privilegeData;
    if (!privilege_name || !actor_id) {
        return res.status(400).send('Missing required fields');
    }
    import ('../prisma/client.js').then(({ prisma }) => {
        prisma.privilege.create({
            data: {
                privilege_name,
                actor_id
            }
        }).then(privilege => {
            res.status(201).send(privilege);
        }).catch(err => {
            console.error(err);
            res.status(500).send('Server error');
        });
    }).finally(() => res.send('Privilege created'));
}

const deletePrivilege = (req, res) => {
    // Logic to delete a privilege
    // uses id from params to find and delete the privilege

    const privilegeId = req.params.id;
    if (!privilegeId) return res.status(400).send('Invalid privilege ID');
    import ('../prisma/client.js').then(({ prisma }) => {
        prisma.privilege.delete({
            where: { privilege_id: parseInt(privilegeId) }
        }).then(() => {
            res.status(200).send('Privilege deleted');
        }).catch(err => {
            console.error(err);
            res.status(500).send('Server error');
        });
    }).finally(() => res.send('Privilege deleted'));
}

const revokePrivilege = (req, res) => {
    // Logic to edit an existing privilege
    // uses user id whose privilege( with privilege_id) is revoked and updates it none or 'denied'

    const privilegeId = req.params.id;
    const user_id = req.body;
    if (!privilegeId || !user_id) return res.status(400).send('Invalid request');
    import ('../prisma/client.js').then(({ prisma }) => {
        prisma.staff.updateMany({
            where: { 
                privilege_id: parseInt(privilegeId),
                user_id: parseInt(user_id)
            },
            data: { privilege_id: null } // Revoking by setting to null or 'denied'
        }).then(() => {
            res.status(200).send('Privilege revoked from user');
        }).catch(err => {
            console.error(err);
            res.status(500).send('Server error');
        });
    }).finally(() => res.send('Privilege revoked'));
}

const revokePrivilegeForAllUsers = (req, res) => {
    // Logic to revoke a privilege from all users
    const privilegeId = req.params.id;
    if (!privilegeId) return res.status(400).send('Invalid privilege ID');
    import ('../prisma/client.js').then(({ prisma }) => {
        prisma.staff.updateMany({
            where: { privilege_id: parseInt(privilegeId) },
            data: { privilege_id: null } // Revoking by setting to null or 'denied'
        }).then(() => {
            res.status(200).send('Privilege revoked from all users');
        }).catch(err => {
            console.error(err);
            res.status(500).send('Server error');
        });
    }).finally(() => res.send('Privilege revoked for all users'));
}

export { createPrivilege, deletePrivilege, revokePrivilege, revokePrivilegeForAllUsers };