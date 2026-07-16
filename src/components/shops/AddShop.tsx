import { type FC, useState, useEffect } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    InputLabel,
    MenuItem,
    Select,
    TextField,
    Alert,
    useTheme,
    useMediaQuery,
} from '@mui/material';
import { usePostApiShops } from '../../api/generated/shops/shops';
import type { ShopInput } from '../../api/generated/models';
import axiosInstance from '../../lib/api-client';

// India location data: State -> District -> City -> Zones
const INDIA_LOCATIONS: Record<string, Record<string, Record<string, string[]>>> = {
    'Andhra Pradesh': {
        'Anantapur': { 'Anantapur': ['Zone-1', 'Zone-2'] },
        'Chittoor': { 'Chittoor': ['Zone-1', 'Zone-2'] },
        'Kadapa': { 'Kadapa': ['Zone-1', 'Zone-2'] },
        'Nellore': { 'Nellore': ['Zone-1'] },
        'Tirupati': { 'Tirupati': ['Zone-1'] },
    },
    'Arunachal Pradesh': {
        'Papum Pare': { 'Itanagar': ['Zone-1'] },
        'Changlang': { 'Changlang': ['Zone-1'] },
    },
    'Assam': {
        'Kamrup': { 'Guwahati': ['Zone-1', 'Zone-2'] },
        'Nagaon': { 'Nagaon': ['Zone-1'] },
    },
    'Bihar': {
        'Patna': { 'Patna': ['Zone-1', 'Zone-2'] },
        'East Champaran': { 'Motihari': ['Zone-1'] },
    },
    'Chhattisgarh': {
        'Raipur': { 'Raipur': ['Zone-1', 'Zone-2'] },
        'Durg': { 'Durg': ['Zone-1'] },
    },
    'Goa': {
        'North Goa': { 'Panaji': ['Zone-1'] },
        'South Goa': { 'Margao': ['Zone-1'] },
    },
    'Gujarat': {
        'Ahmedabad': { 'Ahmedabad': ['Zone-1', 'Zone-2', 'Zone-3'] },
        'Surat': { 'Surat': ['Zone-1', 'Zone-2'] },
        'Vadodara': { 'Vadodara': ['Zone-1'] },
        'Rajkot': { 'Rajkot': ['Zone-1'] },
    },
    'Haryana': {
        'Faridabad': { 'Faridabad': ['Zone-1', 'Zone-2'] },
        'Gurgaon': { 'Gurgaon': ['Zone-1', 'Zone-2'] },
        'Hisar': { 'Hisar': ['Zone-1'] },
    },
    'Himachal Pradesh': {
        'Kangra': { 'Kangra': ['Zone-1'] },
        'Mandi': { 'Mandi': ['Zone-1'] },
        'Shimla': { 'Shimla': ['Zone-1'] },
    },
    'Jharkhand': {
        'Ranchi': { 'Ranchi': ['Zone-1'] },
        'Dhanbad': { 'Dhanbad': ['Zone-1'] },
    },
    'Karnataka': {
        'Bangalore': { 'Bangalore': ['Zone-1', 'Zone-2', 'Zone-3'] },
        'Belgaum': { 'Belgaum': ['Zone-1'] },
        'Mangalore': { 'Mangalore': ['Zone-1'] },
        'Mysore': { 'Mysore': ['Zone-1', 'Zone-2'] },
    },
    'Kerala': {
        'Ernakulam': { 'Kochi': ['Zone-1', 'Zone-2'] },
        'Thiruvananthapuram': { 'Thiruvananthapuram': ['Zone-1'] },
        'Kozhikode': { 'Kozhikode': ['Zone-1'] },
    },
    'Madhya Pradesh': {
        'Indore': { 'Indore': ['Zone-1', 'Zone-2'] },
        'Bhopal': { 'Bhopal': ['Zone-1', 'Zone-2'] },
        'Jabalpur': { 'Jabalpur': ['Zone-1'] },
    },
    'Maharashtra': {
        'Mumbai': { 'Mumbai': ['Zone-1', 'Zone-2', 'Zone-3', 'Zone-4'] },
        'Pune': { 'Pune': ['Zone-1', 'Zone-2'] },
        'Nagpur': { 'Nagpur': ['Zone-1'] },
        'Aurangabad': { 'Aurangabad': ['Zone-1'] },
    },
    'Manipur': {
        'Imphal': { 'Imphal': ['Zone-1'] },
        'Bishnupur': { 'Bishnupur': ['Zone-1'] },
    },
    'Meghalaya': {
        'East Khasi Hills': { 'Shillong': ['Zone-1'] },
    },
    'Mizoram': {
        'Aizawl': { 'Aizawl': ['Zone-1'] },
    },
    'Nagaland': {
        'Kohima': { 'Kohima': ['Zone-1'] },
        'Dimapur': { 'Dimapur': ['Zone-1'] },
    },
    'Odisha': {
        'Cuttack': { 'Cuttack': ['Zone-1'] },
        'Bhubaneswar': { 'Bhubaneswar': ['Zone-1', 'Zone-2'] },
    },
    'Punjab': {
        'Amritsar': { 'Amritsar': ['Zone-1'] },
        'Ludhiana': { 'Ludhiana': ['Zone-1', 'Zone-2'] },
        'Chandigarh': { 'Chandigarh': ['Zone-1'] },
    },
    'Rajasthan': {
        'Jaipur': { 'Jaipur': ['Zone-1', 'Zone-2'] },
        'Jodhpur': { 'Jodhpur': ['Zone-1'] },
        'Udaipur': { 'Udaipur': ['Zone-1'] },
    },
    'Sikkim': {
        'East Sikkim': { 'Gangtok': ['Zone-1'] },
    },
    'Tamil Nadu': {
        'Chennai': { 'Chennai': ['Zone-1', 'Zone-2', 'Zone-3'] },
        'Coimbatore': { 'Coimbatore': ['Zone-1', 'Zone-2'] },
        'Madurai': { 'Madurai': ['Zone-1'] },
        'Tiruchirappalli': { 'Tiruchirappalli': ['Zone-1'] },
        'Salem': { 'Salem': ['Zone-1'] },
    },
    'Telangana': {
        'Hyderabad': { 'Hyderabad': ['Zone-1', 'Zone-2', 'Zone-3'] },
        'Secunderabad': { 'Secunderabad': ['Zone-1'] },
        'Warangal': { 'Warangal': ['Zone-1'] },
    },
    'Tripura': {
        'West Tripura': { 'Agartala': ['Zone-1'] },
    },
    'Uttar Pradesh': {
        'Lucknow': { 'Lucknow': ['Zone-1', 'Zone-2'] },
        'Kanpur': { 'Kanpur': ['Zone-1'] },
        'Agra': { 'Agra': ['Zone-1'] },
        'Varanasi': { 'Varanasi': ['Zone-1'] },
    },
    'Uttarakhand': {
        'Dehradun': { 'Dehradun': ['Zone-1'] },
        'Nainital': { 'Nainital': ['Zone-1'] },
    },
    'West Bengal': {
        'Kolkata': { 'Kolkata': ['Zone-1', 'Zone-2'] },
        'Darjeeling': { 'Darjeeling': ['Zone-1'] },
        'Howrah': { 'Howrah': ['Zone-1'] },
    },
    'Delhi': {
        'Delhi': { 'Delhi': ['Zone-1', 'Zone-2', 'Zone-3'] },
    },
    'Puducherry': {
        'Puducherry': { 'Puducherry': ['Zone-1'] },
    },
};

interface AddShopProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

interface ShopFormData extends ShopInput {
    priceType?: 'Discount' | 'Additional';
    priceValue?: number;
}

const initialShop: ShopFormData = {
    code: '',
    name: '',
    owner: '',
    zone: '',
    city: '',
    district: '',
    state: '',
    pin_code: '',
    country: 'India',
    status: 'Active',
    discountPrice: 0,
    additionalPrice: 0,
    choosePrice: 'Billing Price',
    priceType: 'Discount',
    priceValue: 0,
};

const AddShop: FC<AddShopProps> = ({ open, onClose, onSuccess }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const [formData, setFormData] = useState<ShopFormData>(initialShop);
    const [errors, setErrors] = useState<Partial<Record<keyof ShopFormData, string>>>({});
    const [rateNames, setRateNames] = useState<{ id: number; name: string }[]>([]);
    const { mutate: createShop, isPending, error: apiError } = usePostApiShops();

    useEffect(() => {
        const fetchRateNames = async () => {
            try {
                const response = await axiosInstance.get('/api/rate-names');
                setRateNames(response.data.data || []);
            } catch (err) {
                console.error('Failed to fetch rate names:', err);
            }
        };
        fetchRateNames();
    }, []);

    const validateForm = () => {
        const newErrors: Partial<Record<keyof ShopFormData, string>> = {};

        if (!formData.code) {
            newErrors.code = 'Code is required';
        }
        // Uniqueness check is now handled by backend/API
        if (!formData.name) {
            newErrors.name = 'Name is required';
        }
        if ((formData.priceValue ?? 0) < 0) {
            newErrors.priceValue = 'Price value cannot be negative';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = () => {
        if (validateForm()) {
            const submitData: ShopInput = {
                code: formData.code,
                name: formData.name,
                owner: formData.owner || '',
                zone: formData.zone || '',
                city: formData.city || '',
                district: formData.district || '',
                state: formData.state || '',
                pin_code: formData.pin_code || '',
                country: formData.country || 'India',
                status: formData.status || 'Active',
                choosePrice: formData.choosePrice,
                discountPrice: formData.priceType === 'Discount' ? (formData.priceValue ?? 0) : 0,
                additionalPrice: formData.priceType === 'Additional' ? (formData.priceValue ?? 0) : 0,
            };
            createShop({ data: submitData }, {
                onSuccess: () => {
                    setFormData(initialShop);
                    onSuccess();
                },
            });
        }
    };

    const handleClose = () => {
        setFormData(initialShop);
        setErrors({});
        onClose();
    };

    const handleChange = (field: keyof ShopInput, value: string) => {
        const newData = { ...formData, [field]: value };

        // Auto-populate location fields based on hierarchy for India
        if (formData.country === 'India') {
            if (field === 'state') {
                newData.district = '';
                newData.city = '';
                newData.zone = '';
            } else if (field === 'district') {
                newData.city = '';
                newData.zone = '';
            } else if (field === 'city') {
                newData.zone = '';
            }
        }

        setFormData(newData);
        if (errors[field]) {
            setErrors((prev: Partial<Record<keyof ShopInput, string>>) => ({ ...prev, [field]: '' }));
        }
    };

    // Get available states for selected country
    const getStates = () => {
        if (formData.country === 'India') {
            return Object.keys(INDIA_LOCATIONS);
        }
        return [];
    };

    // Get available districts for selected state
    const getDistricts = () => {
        if (formData.country === 'India' && formData.state) {
            return Object.keys(INDIA_LOCATIONS[formData.state] || {});
        }
        return [];
    };

    // Get available cities for selected district
    const getCities = () => {
        if (formData.country === 'India' && formData.state && formData.district) {
            return Object.keys(INDIA_LOCATIONS[formData.state]?.[formData.district] || {});
        }
        return [];
    };

    // Get available zones for selected city
    const getZones = () => {
        if (formData.country === 'India' && formData.state && formData.district && formData.city) {
            return INDIA_LOCATIONS[formData.state]?.[formData.district]?.[formData.city] || [];
        }
        return [];
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth={isMobile ? 'xs' : 'sm'} fullWidth>
            <DialogTitle sx={{ fontSize: { xs: '1.25rem', sm: '1.5rem' }, fontWeight: 600, px: { xs: 2, sm: 3 } }}>Add New Shop</DialogTitle>
            <DialogContent sx={{ px: { xs: 2, sm: 3 }, py: 2 }}>
                {apiError && (
                    <Alert severity='error' sx={{ mb: 2 }}>
                        Failed to create shop: {apiError.message}
                    </Alert>
                )}
                <Box component='form' sx={{ pt: 2 }}>
                    <TextField
                        fullWidth
                        label='Code'
                        size='small'
                        value={formData.code}
                        onChange={(e) => handleChange('code', e.target.value)}
                        error={!!errors.code}
                        helperText={errors.code}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Name'
                        size='small'
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                        error={!!errors.name}
                        helperText={errors.name}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Owner'
                        size='small'
                        value={formData.owner || ''}
                        onChange={(e) => handleChange('owner', e.target.value)}
                        error={!!errors.owner}
                        helperText={errors.owner}
                        margin='normal'
                    />
                    {formData.country === 'India' ? (
                        <>
                            <FormControl fullWidth margin='normal'>
                                <InputLabel>State</InputLabel>
                                <Select
                                    value={formData.state || ''}
                                    label='State'
                                    onChange={(e) => handleChange('state', e.target.value)}
                                    size='small'
                                >
                                    <MenuItem value=''>
                                        <em>Select State</em>
                                    </MenuItem>
                                    {getStates().map((state) => (
                                        <MenuItem key={state} value={state}>
                                            {state}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth margin='normal' disabled={!formData.state}>
                                <InputLabel>District</InputLabel>
                                <Select
                                    value={formData.district || ''}
                                    label='District'
                                    onChange={(e) => handleChange('district', e.target.value)}
                                    size='small'
                                >
                                    <MenuItem value=''>
                                        <em>Select District</em>
                                    </MenuItem>
                                    {getDistricts().map((district) => (
                                        <MenuItem key={district} value={district}>
                                            {district}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth margin='normal' disabled={!formData.district}>
                                <InputLabel>City</InputLabel>
                                <Select
                                    value={formData.city || ''}
                                    label='City'
                                    onChange={(e) => handleChange('city', e.target.value)}
                                    size='small'
                                >
                                    <MenuItem value=''>
                                        <em>Select City</em>
                                    </MenuItem>
                                    {getCities().map((city) => (
                                        <MenuItem key={city} value={city}>
                                            {city}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                            <FormControl fullWidth margin='normal' disabled={!formData.city}>
                                <InputLabel>Zone</InputLabel>
                                <Select
                                    value={formData.zone || ''}
                                    label='Zone'
                                    onChange={(e) => handleChange('zone', e.target.value)}
                                    size='small'
                                >
                                    <MenuItem value=''>
                                        <em>Select Zone</em>
                                    </MenuItem>
                                    {getZones().map((zone) => (
                                        <MenuItem key={zone} value={zone}>
                                            {zone}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </>
                    ) : (
                        <>
                            <TextField
                                fullWidth
                                label='State'
                                size='small'
                                value={formData.state || ''}
                                onChange={(e) => handleChange('state', e.target.value)}
                                margin='normal'
                            />
                            <TextField
                                fullWidth
                                label='District'
                                size='small'
                                value={formData.district || ''}
                                onChange={(e) => handleChange('district', e.target.value)}
                                margin='normal'
                            />
                            <TextField
                                fullWidth
                                label='City'
                                size='small'
                                value={formData.city || ''}
                                onChange={(e) => handleChange('city', e.target.value)}
                                margin='normal'
                            />
                            <TextField
                                fullWidth
                                label='Zone'
                                size='small'
                                value={formData.zone || ''}
                                onChange={(e) => handleChange('zone', e.target.value)}
                                margin='normal'
                            />
                        </>
                    )}
                    <TextField
                        fullWidth
                        label='Pin Code'
                        size='small'
                        value={formData.pin_code || ''}
                        onChange={(e) => handleChange('pin_code', e.target.value)}
                        margin='normal'
                    />
                    <TextField
                        fullWidth
                        label='Country'
                        size='small'
                        value={formData.country || 'India'}
                        onChange={(e) => handleChange('country', e.target.value)}
                        margin='normal'
                    />
                    <FormControl fullWidth margin='normal'>
                        <InputLabel>Price Adjustment Type</InputLabel>
                        <Select
                            value={formData.priceType || 'Discount'}
                            label='Price Adjustment Type'
                            onChange={(e) => {
                                const type = e.target.value as 'Discount' | 'Additional';
                                setFormData(prev => ({ ...prev, priceType: type }));
                            }}
                            size='small'
                        >
                            <MenuItem value='Discount'>Discount Price</MenuItem>
                            <MenuItem value='Additional'>Additional Charge</MenuItem>
                        </Select>
                    </FormControl>
                    <TextField
                        fullWidth
                        type='number'
                        label='Price Value'
                        size='small'
                        value={formData.priceValue ?? 0}
                        onChange={(e) => {
                            const parsed = e.target.value === '' ? 0 : Number(e.target.value);
                            setFormData(prev => ({ ...prev, priceValue: Number.isNaN(parsed) ? 0 : parsed }));
                            if (errors.priceValue) {
                                setErrors(prev => ({ ...prev, priceValue: '' }));
                            }
                        }}
                        error={!!errors.priceValue}
                        helperText={errors.priceValue}
                        margin='normal'
                        inputProps={{ min: 0, step: '0.01' }}
                    />
                    <FormControl fullWidth margin='normal'>
                        <InputLabel>Choose Price</InputLabel>
                        <Select
                            value={formData.choosePrice || 'Billing Price'}
                            label='Choose Price'
                            onChange={(e) => handleChange('choosePrice', e.target.value)}
                            size='small'
                        >
                            <MenuItem value='Billing Price'>Billing Price (Default)</MenuItem>
                            <MenuItem value='VENCOB'>VENCOB</MenuItem>
                            <MenuItem value='CTBTA'>CTBTA</MenuItem>
                            <MenuItem value='CPWA'>CPWA</MenuItem>
                            {rateNames.map((rateName) => (
                                <MenuItem key={rateName.id} value={rateName.name}>
                                    {rateName.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth margin='normal'>
                        <InputLabel>Status</InputLabel>
                        <Select
                            value={formData.status || 'Active'}
                            label='Status'
                            onChange={(e) => handleChange('status', e.target.value)}
                            size='small'
                        >
                            <MenuItem value='Active'>Active</MenuItem>
                            <MenuItem value='Inactive'>Inactive</MenuItem>
                        </Select>
                    </FormControl>
                </Box>
            </DialogContent>
            <DialogActions sx={{ px: { xs: 2, sm: 3 }, py: 2, gap: 1, flexDirection: { xs: 'column-reverse', sm: 'row' } }}>
                <Button onClick={handleClose} sx={{ width: { xs: '100%', sm: 'auto' } }}>Cancel</Button>
                <Button onClick={handleSubmit} variant='contained' disabled={isPending} sx={{ width: { xs: '100%', sm: 'auto' } }}>
                    {isPending ? 'Adding...' : 'Add Shop'}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default AddShop;