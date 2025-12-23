import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  Image,
  Animated,
  Easing,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import MapView, { Marker, Polyline } from 'react-native-maps';

const { width, height } = Dimensions.get('window');

type RootStackParamList = {
  Home: undefined;
  Restaurant: { restaurant: any };
};

type OrderTrackingScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface RouteParams {
  orderId: string;
}

interface OrderStatus {
  id: number;
  title: string;
  description: string;
  icon: string;
  isCompleted: boolean;
  time?: string;
}

interface Driver {
  id: string;
  name: string;
  rating: number;
  vehicle: string;
  phone: string;
  location: {
    latitude: number;
    longitude: number;
  };
}

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

const OrderTrackingScreen: React.FC = () => {
  const navigation = useNavigation<OrderTrackingScreenNavigationProp>();
  const route = useRoute();
  const { orderId } = route.params as RouteParams;

  const [orderStatus, setOrderStatus] = useState<OrderStatus[]>([
    { id: 1, title: 'Order Placed', description: 'Your order has been received', icon: 'checkmark-circle', isCompleted: true, time: '2:30 PM' },
    { id: 2, title: 'Order Confirmed', description: 'Restaurant accepted your order', icon: 'restaurant', isCompleted: true, time: '2:32 PM' },
    { id: 3, title: 'Food Preparation', description: 'Chef is preparing your food', icon: 'fast-food', isCompleted: true, time: '2:45 PM' },
    { id: 4, title: 'Order Ready', description: 'Your order is ready for pickup', icon: 'bag-check', isCompleted: false, time: '3:00 PM' },
    { id: 5, title: 'On the Way', description: 'Driver is delivering your order', icon: 'bicycle', isCompleted: false },
    { id: 6, title: 'Delivered', description: 'Enjoy your meal!', icon: 'home', isCompleted: false },
  ]);

  const [estimatedDelivery, setEstimatedDelivery] = useState<string>('3:15 PM');
  const [driver, setDriver] = useState<Driver>({
    id: 'DRV-001',
    name: 'Michael Chen',
    rating: 4.9,
    vehicle: 'Honda Civic • White',
    phone: '+1 (555) 123-4567',
    location: {
      latitude: 40.7128,
      longitude: -74.0060,
    },
  });

  const [orderItems, setOrderItems] = useState<OrderItem[]>([
    { id: '1', name: 'Margherita Pizza', quantity: 1, price: 14.99 },
    { id: '2', name: 'Garlic Bread', quantity: 1, price: 5.99 },
    { id: '3', name: 'Coca-Cola', quantity: 2, price: 3.99 },
  ]);

  const [restaurantLocation] = useState({
    latitude: 40.7580,
    longitude: -73.9855,
  });

  const [deliveryLocation] = useState({
    latitude: 40.7282,
    longitude: -74.0776,
  });

  const progressAnimation = useRef(new Animated.Value(0)).current;
  const driverAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Simulate order progress
    const timer = setTimeout(() => {
      const updatedStatus = [...orderStatus];
      updatedStatus[3].isCompleted = true;
      updatedStatus[3].time = '3:05 PM';
      updatedStatus[4].isCompleted = true;
      updatedStatus[4].time = '3:10 PM';
      setOrderStatus(updatedStatus);
      setEstimatedDelivery('3:20 PM');
    }, 5000);

    // Animate progress bar
    Animated.timing(progressAnimation, {
      toValue: 0.66, // 4 out of 6 steps completed
      duration: 2000,
      easing: Easing.ease,
      useNativeDriver: false,
    }).start();

    // Animate driver marker
    Animated.loop(
      Animated.sequence([
        Animated.timing(driverAnimation, {
          toValue: 1,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.timing(driverAnimation, {
          toValue: 0,
          duration: 2000,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => {
      clearTimeout(timer);
      progressAnimation.stopAnimation();
      driverAnimation.stopAnimation();
    };
  }, []);

  const progressWidth = progressAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  const driverPulse = driverAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.5],
  });

  const handleCallDriver = () => {
    // In a real app, this would initiate a phone call
    console.log(`Calling driver: ${driver.phone}`);
  };

  const handleMessageDriver = () => {
    // In a real app, this would open a messaging interface
    console.log(`Messaging driver: ${driver.id}`);
  };

  const renderStatusItem = (status: OrderStatus, index: number) => {
    const isCurrent = index === orderStatus.findIndex(s => !s.isCompleted);
    
    return (
      <View key={status.id} style={styles.statusItem}>
        <View style={styles.statusIconContainer}>
          <View style={[
            styles.statusIcon,
            status.isCompleted ? styles.statusIconCompleted : styles.statusIconPending,
            isCurrent && styles.statusIconCurrent,
          ]}>
            <Icon
              name={status.icon}
              size={20}
              color={status.isCompleted ? '#fff' : (isCurrent ? '#FF6B6B' : '#999')}
            />
          </View>
          {index < orderStatus.length - 1 && (
            <View style={[
              styles.statusLine,
              orderStatus[index + 1].isCompleted ? styles.statusLineCompleted : styles.statusLinePending,
            ]} />
          )}
        </View>
        <View style={styles.statusInfo}>
          <Text style={[
            styles.statusTitle,
            status.isCompleted && styles.statusTitleCompleted,
            isCurrent && styles.statusTitleCurrent,
          ]}>
            {status.title}
          </Text>
          <Text style={styles.statusDescription}>{status.description}</Text>
          {status.time && (
            <Text style={styles.statusTime}>{status.time}</Text>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Icon name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Order Tracking</Text>
          <Text style={styles.orderId}>Order #{orderId}</Text>
        </View>
        <TouchableOpacity>
          <Icon name="help-circle-outline" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
        </View>
        <View style={styles.progressLabels}>
          <Text style={styles.progressLabel}>Ordered</Text>
          <Text style={styles.progressLabel}>On the way</Text>
          <Text style={styles.progressLabel}>Delivered</Text>
        </View>
      </View>

      {/* Delivery Time */}
      <View style={styles.deliveryTimeContainer}>
        <Icon name="time-outline" size={24} color="#FF6B6B" />
        <View style={styles.deliveryTimeInfo}>
          <Text style={styles.deliveryTimeLabel}>Estimated Delivery</Text>
          <Text style={styles.deliveryTime}>{estimatedDelivery}</Text>
        </View>
        <View style={styles.timerContainer}>
          <Text style={styles.timer}>~15 min</Text>
        </View>
      </View>

      {/* Map */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: 40.73061,
            longitude: -73.935242,
            latitudeDelta: 0.0922,
            longitudeDelta: 0.0421,
          }}
        >
          {/* Restaurant Marker */}
          <Marker
            coordinate={restaurantLocation}
            title="Italian Bistro"
            description="Restaurant"
          >
            <View style={styles.restaurantMarker}>
              <Icon name="restaurant" size={20} color="#fff" />
            </View>
          </Marker>

          {/* Delivery Location Marker */}
          <Marker
            coordinate={deliveryLocation}
            title="Delivery Location"
            description="Your location"
          >
            <View style={styles.deliveryMarker}>
              <Icon name="home" size={20} color="#fff" />
            </View>
          </Marker>

          {/* Driver Marker with Animation */}
          <Marker coordinate={driver.location}>
            <Animated.View style={[styles.driverMarker, { transform: [{ scale: driverPulse }] }]}>
              <View style={styles.driverMarkerInner}>
                <Icon name="bicycle" size={16} color="#fff" />
              </View>
            </Animated.View>
          </Marker>

          {/* Delivery Route */}
          <Polyline
            coordinates={[restaurantLocation, driver.location, deliveryLocation]}
            strokeColor="#FF6B6B"
            strokeWidth={3}
            lineDashPattern={[5, 5]}
          />
        </MapView>
      </View>

      {/* Driver Info */}
      <View style={styles.driverInfoContainer}>
        <View style={styles.driverHeader}>
          <View style={styles.driverAvatar}>
            <Icon name="person-circle-outline" size={40} color="#666" />
          </View>
          <View style={styles.driverDetails}>
            <Text style={styles.driverName}>{driver.name}</Text>
            <View style={styles.driverMeta}>
              <Icon name="star" size={16} color="#FFD700" />
              <Text style={styles.driverRating}>{driver.rating}</Text>
              <Text style={styles.driverVehicle}>{driver.vehicle}</Text>
            </View>
          </View>
          <View style={styles.driverActions}>
            <TouchableOpacity style={styles.callButton} onPress={handleCallDriver}>
              <Icon name="call-outline" size={20} color="#FF6B6B" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.messageButton} onPress={handleMessageDriver}>
              <Icon name="chatbubble-outline" size={20} color="#666" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Order Status Timeline */}
      <View style={styles.statusContainer}>
        <Text style={styles.statusTitle}>Order Status</Text>
        {orderStatus.map(renderStatusItem)}
      </View>

      {/* Order Items */}
      <View style={styles.orderItemsContainer}>
        <Text style={styles.sectionTitle}>Your Order</Text>
        {orderItems.map(item => (
          <View key={item.id} style={styles.orderItem}>
            <Text style={styles.orderItemName}>{item.name}</Text>
            <View style={styles.orderItemRight}>
              <Text style={styles.orderItemQuantity}>x{item.quantity}</Text>
              <Text style={styles.orderItemPrice}>${(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          </View>
        ))}
        <View style={styles.orderTotal}>
          <Text style={styles.orderTotalLabel}>Total Paid</Text>
          <Text style={styles.orderTotalValue}>$28.96</Text>
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity style={styles.trackButton}>
          <Icon name="refresh" size={20} color="#FF6B6B" />
          <Text style={styles.trackButtonText}>Refresh Status</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.helpButton}>
          <Icon name="help-circle-outline" size={20} color="#666" />
          <Text style={styles.helpButtonText}>Need Help?</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerCenter: {
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  orderId: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  progressContainer: {
    padding: 20,
    backgroundColor: '#fff',
  },
  progressBar: {
    height: 4,
    backgroundColor: '#f0f0f0',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#FF6B6B',
  },
  progressLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  progressLabel: {
    fontSize: 12,
    color: '#666',
  },
  deliveryTimeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 1,
  },
  deliveryTimeInfo: {
    flex: 1,
    marginLeft: 15,
  },
  deliveryTimeLabel: {
    fontSize: 14,
    color: '#666',
  },
  deliveryTime: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 2,
  },
  timerContainer: {
    backgroundColor: '#FFF5F5',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 15,
  },
  timer: {
    color: '#FF6B6B',
    fontSize: 14,
    fontWeight: '600',
  },
  mapContainer: {
    height: 200,
    marginTop: 1,
  },
  map: {
    width: '100%',
    height: '100%',
  },
  restaurantMarker: {
    backgroundColor: '#4CAF50',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deliveryMarker: {
    backgroundColor: '#2196F3',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverMarker: {
    backgroundColor: '#FF6B6B',
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverMarkerInner: {
    backgroundColor: '#FF6B6B',
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  driverInfoContainer: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 1,
  },
  driverHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  driverAvatar: {
    marginRight: 15,
  },
  driverDetails: {
    flex: 1,
  },
  driverName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  driverMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  driverRating: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
  },
  driverVehicle: {
    fontSize: 14,
    color: '#666',
  },
  driverActions: {
    flexDirection: 'row',
    gap: 10,
  },
  callButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFF5F5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusContainer: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 20,
  },
  statusItem: {
    flexDirection: 'row',
    marginBottom: 25,
  },
  statusIconContainer: {
    alignItems: 'center',
    marginRight: 15,
    width: 40,
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  statusIconCompleted: {
    backgroundColor: '#4CAF50',
  },
  statusIconPending: {
    backgroundColor: '#f0f0f0',
  },
  statusIconCurrent: {
    backgroundColor: '#FFF5F5',
    borderWidth: 2,
    borderColor: '#FF6B6B',
  },
  statusLine: {
    position: 'absolute',
    top: 40,
    width: 2,
    height: 50,
  },
  statusLineCompleted: {
    backgroundColor: '#4CAF50',
  },
  statusLinePending: {
    backgroundColor: '#f0f0f0',
  },
  statusInfo: {
    flex: 1,
    paddingTop: 8,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 5,
  },
  statusTitleCompleted: {
    color: '#4CAF50',
  },
  statusTitleCurrent: {
    color: '#FF6B6B',
  },
  statusDescription: {
    fontSize: 14,
    color: '#999',
    marginBottom: 5,
  },
  statusTime: {
    fontSize: 12,
    color: '#999',
  },
  orderItemsContainer: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  orderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  orderItemName: {
    fontSize: 16,
    color: '#333',
    flex: 1,
  },
  orderItemRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  orderItemQuantity: {
    fontSize: 14,
    color: '#666',
  },
  orderItemPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  orderTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 15,
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  orderTotalLabel: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  orderTotalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 10,
    gap: 10,
  },
  trackButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF5F5',
    paddingVertical: 15,
    borderRadius: 25,
    gap: 10,
  },
  trackButtonText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
  },
  helpButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f0f0',
    paddingVertical: 15,
    borderRadius: 25,
    gap: 10,
  },
  helpButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default OrderTrackingScreen;