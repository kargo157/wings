import UsersDetails from '../components/users/UsersDetails';
import { Container, Typography } from '@mui/material';

const Users = () => (
    <Container maxWidth='xl'>
        <Typography variant='h4' component='h1' gutterBottom sx={{ my: 3 }}>
            Users
        </Typography>
        <UsersDetails />
    </Container>
);

export default Users;