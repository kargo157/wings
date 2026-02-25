import { Container } from '@mui/material';
import CollectionDetails from '../components/collections/CollectionDetails';

const Collections = () => (
    <Container maxWidth='xl' sx={{ py: { xs: 1.5, md: 3 } }}>
        <CollectionDetails />
    </Container>
);

export default Collections;
