import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useCart } from '../context/CartContext';

type RootStackParamList = {
  OrderTracking: { orderId: string };
  Cart: undefined;
  Home: undefined;
};

type CheckoutScreenNavigationProp = StackNavigationProp<RootStackParamList, 'OrderTracking'>;

interface DeliveryAddress {
  id: string;
  name: string;
  address: string;
  phone: string;
  isDefault: boolean;
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'cash' | 'paypal';
  last4?: string;
  name: string;
  isDefault: boolean;
}

const CheckoutScreen: React.FC = () => {
  const navigation = useNavigation<CheckoutScreenNavigationProp>();
  const { cartItems, getCartTotal, clearCart } = useCart();

  const [selectedAddress, setSelectedAddress] = useState<string>('1');
  const [selectedPayment, setSelectedPayment] = useState<string>('1');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [specialInstructions, setSpecialInstructions] = useState<string>('');
  const [tipAmount, setTipAmount] = useState<number>(2);

  const addresses: DeliveryAddress[] = [
    {
      id: '1',
      name: 'Home',
      address: '123 Main Street, Apt 4B, New York, NY 10001',
      phone: '+1 (555) 123-4567',
      isDefault: true,
    },
    {
      id: '2',
      name: 'Work',
      address: '456 Business Ave, Floor 15, New York, NY 10002',
      phone: '+1 (555) 987-6543',
      isDefault: false,
    },
    {
      id: '3',
      name: 'Other',
      address: '789 Park Street, New York, NY 10003',
      phone: '+1 (555) 456-7890',
      isDefault: false,
    },
  ];

  const paymentMethods: PaymentMethod[] = [
    {
      id: '1',
      type: 'card',
      last4: '4242',
      name: 'Visa ending in 4242',
      isDefault: true,
    },
    {
      id: '2',
      type: 'card',
      last4: '8888',
      name: 'MasterCard ending in 8888',
      isDefault: false,
    },
    {
      id: '3',
      type: 'cash',
      name: 'Cash on Delivery',
      isDefault: false,
    },
    {
      id: '4',
      type: 'paypal',
      name: 'PayPal',
      isDefault: false,
    },
  ];

  const subtotal = getCartTotal();
  const deliveryFee = 2.99;
  const tax = subtotal * 0.08;
  const tip = tipAmount;
  const total = subtotal + deliveryFee + tax + tip;

  const tipOptions = [
    { amount: 0, label: 'No Tip' },
    { amount: 2, label: '$2.00' },
    { amount: 3, label: '$3.00' },
    { amount: 5, label: '$5.00' },
    { amount: (subtotal * 0.1), label: '10%' },
    { amount: (subtotal * 0.15), label: '15%' },
    { amount: (subtotal * 0.2), label: '20%' },
  ];

  const handlePlaceOrder = useCallback(async () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Your cart is empty. Please add items before placing an order.');
      return;
    }

    setIsProcessing(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Generate order ID
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Clear cart and navigate to tracking
    clearCart();
    setIsProcessing(false);
    
    navigation.replace('OrderTracking', { orderId });
  }, [cartItems, clearCart, navigation]);

  const renderAddressItem = useCallback((address: DeliveryAddress) => (
    <TouchableOpacity
      key={address.id}
      style={[
        styles.addressItem,
        selectedAddress === address.id && styles.addressItemSelected,
      ]}
      onPress={() => setSelectedAddress(address.id)}
    >
      <View style={styles.addressHeader}>
        <Text style={styles.addressName}>{address.name}</Text>
        {address.isDefault && (
          <View style={styles.defaultBadge}>
            <Text style={styles.defaultBadgeText}>Default</Text>
          </View>
        )}
      </View>
      <Text style={styles.addressText}>{address.address}</Text>
      <Text style={styles.phoneText}>{address.phone}</Text>
      {selectedAddress === address.id && (
        <Icon name="checkmark-circle" size={24} color="#4CAF50" style={styles.checkIcon} />
      )}
    </TouchableOpacity>
  ), [selectedAddress]);

  const renderPaymentMethod = useCallback((method: PaymentMethod) => (
    <TouchableOpacity
      key={method.id}
      style={[
        styles.paymentItem,
        selectedPayment === method.id && styles.paymentItemSelected,
      ]}
      onPress={() => setSelectedPayment(method.id)}
    >
      <View style={styles.paymentIcon}>
        {method.type === 'card' && <Icon name="card-outline" size={24} color="#666" />}
        {method.type === 'cash' && <Icon name="cash-outline" size={24} color="#666" />}
        {method.type === 'paypal' && <Icon name="logo-paypal" size={24} color="#0070BA" />}
      </View>
      <View style={styles.paymentInfo}>
        <Text style={styles.paymentName}>{method.name}</Text>
        {method.type === 'card' && (
          <Text style={styles.paymentDescription}>Expires 12/25</Text>
        )}
        {method.type === 'cash' && (
          <Text style={styles.paymentDescription}>Pay when food arrives</Text>
        )}
        {method.type === 'paypal' && (
          <Text style={styles.paymentDescription}>Pay with PayPal account</Text>
        )}
      </View>
      {selectedPayment === method.id && (
        <Icon name="checkmark-circle" size={24} color="#4CAF50" />
      )}
    </TouchableOpacity>
  ), [selectedPayment]);

  const renderTipOption = useCallback((option: { amount: number; label: string }) => (
    <TouchableOpacity
      key={option.label}
      style={[
        styles.tipOption,
        tipAmount === option.amount && styles.tipOptionSelected,
      ]}
      onPress={() => setTipAmount(option.amount)}
    >
      <Text style={[
        styles.tipOptionText,
        tipAmount === option.amount && styles.tipOptionTextSelected,
      ]}>
        {option.label}
      </Text>
      {option.amount > 0 && (
        <Text style={[
          styles.tipAmountText,
          tipAmount === option.amount && styles.tipAmountTextSelected,
        ]}>
          ${option.amount.toFixed(2)}
        </Text>
      )}
    </TouchableOpacity>
  ), [tipAmount]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Icon name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Checkout</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Delivery Address */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="location-outline" size={24} color="#FF6B6B" />
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <TouchableOpacity>
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>
          {addresses.map(renderAddressItem)}
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="card-outline" size={24} color="#FF6B6B" />
            <Text style={styles.sectionTitle}>Payment Method</Text>
            <TouchableOpacity>
              <Text style={styles.editText}>Add New</Text>
            </TouchableOpacity>
          </View>
          {paymentMethods.map(renderPaymentMethod)}
        </View>

        {/* Special Instructions */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="create-outline" size={24} color="#FF6B6B" />
            <Text style={styles.sectionTitle}>Special Instructions</Text>
          </View>
          <TextInput
            style={styles.instructionsInput}
            placeholder="Any special instructions for the restaurant or delivery?"
            placeholderTextColor="#999"
            multiline
            numberOfLines={3}
            value={specialInstructions}
            onChangeText={setSpecialInstructions}
          />
        </View>

        {/* Tip */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="heart-outline" size={24} color="#FF6B6B" />
            <Text style={styles.sectionTitle}>Tip Your Driver</Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tipOptionsContainer}
          >
            {tipOptions.map(renderTipOption)}
          </ScrollView>
          <View style={styles.customTipContainer}>
            <Text style={styles.customTipLabel}>Custom Tip:</Text>
            <TextInput
              style={styles.customTipInput}
              placeholder="$0.00"
              placeholderTextColor="#999"
              keyboardType="decimal-pad"
              value={tipAmount > 0 ? tipAmount.toString() : ''}
              onChangeText={(text) => {
                const value = parseFloat(text) || 0;
                setTipAmount(value);
              }}
            />
          </View>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Icon name="receipt-outline" size={24} color="#FF6B6B" />
            <Text style={styles.sectionTitle}>Order Summary</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Subtotal ({cartItems.length} items)</Text>
            <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>${deliveryFee.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Tax</Text>
            <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Tip</Text>
            <Text style={styles.summaryValue}>${tip.toFixed(2)}</Text>
          </View>
          <View style={[styles.summaryItem, styles.totalItem]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>

        {/* Terms */}
        <View style={styles.termsContainer}>
          <Text style={styles.termsText}>
            By placing your order, you agree to our Terms of Service and Privacy Policy.
            Your order will be prepared by the restaurant and delivered by our partner.
          </Text>
        </View>
      </ScrollView>

      {/* Place Order Button */}
      <View style={styles.footer}>
        <View style={styles.totalContainer}>
          <Text style={styles.footerTotalLabel}>Total</Text>
          <Text style={styles.footerTotalValue}>${total.toFixed(2)}</Text>
        </View>
        <TouchableOpacity
          style={[
            styles.placeOrderButton,
            (cartItems.length === 0 || isProcessing) && styles.placeOrderButtonDisabled,
          ]}
          onPress={handlePlaceOrder}
          disabled={cartItems.length === 0 || isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <Text style={styles.placeOrderButtonText}>Place Order</Text>
              <Icon name="arrow-forward" size={20} color="#fff" />
            </>
          )}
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
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  section: {
    backgroundColor: '#fff',
    marginTop: 10,
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  sectionTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  editText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
  },
  addressItem: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
    position: 'relative',
  },
  addressItemSelected: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFF5F5',
  },
  addressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  addressName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  defaultBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  defaultBadgeText: {
    fontSize: 12,
    color: '#4CAF50',
    fontWeight: '600',
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 5,
  },
  phoneText: {
    fontSize: 14,
    color: '#666',
  },
  checkIcon: {
    position: 'absolute',
    top: 15,
    right: 15,
  },
  paymentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    padding: 15,
    marginBottom: 10,
  },
  paymentItemSelected: {
    borderColor: '#FF6B6B',
    backgroundColor: '#FFF5F5',
  },
  paymentIcon: {
    marginRight: 15,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  paymentDescription: {
    fontSize: 14,
    color: '#666',
  },
  instructionsInput: {
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    padding: 15,
    fontSize: 16,
    color: '#333',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  tipOptionsContainer: {
    gap: 10,
    paddingBottom: 15,
  },
  tipOption: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    minWidth: 80,
  },
  tipOptionSelected: {
    backgroundColor: '#FF6B6B',
  },
  tipOptionText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  tipOptionTextSelected: {
    color: '#fff',
  },
  tipAmountText: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  tipAmountTextSelected: {
    color: '#fff',
  },
  customTipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 10,
  },
  customTipLabel: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  customTipInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  totalItem: {
    borderBottomWidth: 0,
    paddingTop: 15,
    marginTop: 5,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  termsContainer: {
    padding: 20,
    marginTop: 10,
    backgroundColor: '#fff',
  },
  termsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    textAlign: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalContainer: {
    flex: 1,
  },
  footerTotalLabel: {
    fontSize: 14,
    color: '#666',
  },
  footerTotalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  placeOrderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 30,
    paddingVertical: 16,
    borderRadius: 25,
    gap: 10,
  },
  placeOrderButtonDisabled: {
    backgroundColor: '#ccc',
  },
  placeOrderButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default CheckoutScreen;