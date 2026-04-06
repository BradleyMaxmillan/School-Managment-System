import verifyToken from '../middleware/verifyToken.js';
import { createPrivilege, deletePrivilege, revokePrivilege, revokePrivilegeForAllUsers } from '../helpers/privileges.helper.js';

export default router = () => import ('express').then(({ Router }) => {
    const router = Router();

    router.post('/new', verifyToken, withRole('Admin'), createPrivilege);
    router.put('/revoke/:id', verifyToken, withRole('Admin'), revokePrivilege);
    router.put('/revoke-all/:id', verifyToken, withRole('Admin'), revokePrivilegeForAllUsers);
    router.delete('/delete/:id', verifyToken, withRole('Admin'), deletePrivilege);

    return router;
});