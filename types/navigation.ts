import { StackNavigationProp } from '@react-navigation/stack';

export type RootStackParamList = {
  Main: undefined;
  Restaurant: { restaurant: any };
  Checkout: undefined;
  OrderTracking: { orderId: string };
  Cart: undefined;
  Home: undefined;
  Search: undefined;
  Profile: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  Cart: undefined;
  Profile: undefined;
};

export type RestaurantScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Restaurant'>;
export type CheckoutScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Checkout'>;
export type OrderTrackingScreenNavigationProp = StackNavigationProp<RootStackParamList, 'OrderTracking'>;