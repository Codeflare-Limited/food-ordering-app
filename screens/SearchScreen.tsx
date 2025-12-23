import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { restaurants } from '../data/mockData';
Icon.loadFont();

type RootStackParamList = {
  Restaurant: { restaurant: any };
  Home: undefined;
};

type SearchScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Restaurant'>;

interface Restaurant {
  id: string;
  name: string;
  rating: number;
  category: string;
  deliveryTime: string;
  priceRange: string;
  description: string;
  image: any;
}

interface SearchResult extends Restaurant {
  category: string;
}

interface SearchFilter {
  category: string | null;
  minRating: number;
  deliveryTime: string | null;
  priceRange: string | null;
}

const SearchScreen: React.FC = () => {
  const navigation = useNavigation<SearchScreenNavigationProp>();
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [showFilters, setShowFilters] = useState<boolean>(false);
  const [filters, setFilters] = useState<SearchFilter>({
    category: null,
    minRating: 0,
    deliveryTime: null,
    priceRange: null,
  });

  const categories = useMemo(() => [
    { id: 'all', name: 'All' },
    { id: 'italian', name: 'Italian' },
    { id: 'japanese', name: 'Japanese' },
    { id: 'american', name: 'American' },
    { id: 'mexican', name: 'Mexican' },
    { id: 'chinese', name: 'Chinese' },
    { id: 'indian', name: 'Indian' },
    { id: 'vegetarian', name: 'Vegetarian' },
  ], []);

  const deliveryTimes = useMemo(() => [
    { id: 'fast', name: 'Fast Delivery', value: '15-25 min' },
    { id: 'medium', name: 'Medium', value: '25-35 min' },
    { id: 'any', name: 'Any', value: null },
  ], []);

  const priceRanges = useMemo(() => [
    { id: '$', name: '$', description: 'Budget' },
    { id: '$$', name: '$$', description: 'Moderate' },
    { id: '$$$', name: '$$$', description: 'Expensive' },
    { id: 'any', name: 'Any', value: null },
  ], []);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim() && !filters.category && filters.minRating === 0) {
      return restaurants;
    }

    return restaurants.filter(restaurant => {
      const matchesSearch = searchQuery.trim() === '' ||
        restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        restaurant.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = !filters.category || filters.category === 'all' || 
        restaurant.category.toLowerCase() === filters.category.toLowerCase();

      const matchesRating = restaurant.rating >= filters.minRating;

      const matchesDelivery = !filters.deliveryTime || 
        filters.deliveryTime === 'any' ||
        restaurant.deliveryTime === filters.deliveryTime;

      const matchesPrice = !filters.priceRange ||
        filters.priceRange === 'any' ||
        restaurant.priceRange === filters.priceRange;

      return matchesSearch && matchesCategory && matchesRating && matchesDelivery && matchesPrice;
    });
  }, [searchQuery, filters]);

  const handleSearch = useCallback((text: string) => {
    setSearchQuery(text);
    setIsSearching(true);
    setTimeout(() => setIsSearching(false), 300);
  }, []);

  const handleFilterChange = useCallback((key: keyof SearchFilter, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      category: null,
      minRating: 0,
      deliveryTime: null,
      priceRange: null,
    });
  }, []);

  const renderRestaurantItem = useCallback(({ item }: { item: Restaurant }) => (
    <TouchableOpacity
      style={styles.restaurantCard}
      onPress={() => navigation.navigate('Restaurant', { restaurant: item })}
    >
      <Image source={item.image} style={styles.restaurantImage} />
      <View style={styles.restaurantInfo}>
        <Text style={styles.restaurantName}>{item.name}</Text>
        <View style={styles.restaurantDetails}>
          <Icon name="star" size={16} color="#FFD700" />
          <Text style={styles.rating}>{item.rating} • {item.category} • {item.deliveryTime}</Text>
        </View>
        <Text style={styles.restaurantDescription} numberOfLines={2}>
          {item.description}
        </Text>
        <Text style={styles.priceRange}>{item.priceRange}</Text>
      </View>
    </TouchableOpacity>
  ), [navigation]);

  const renderEmptyState = useCallback(() => (
    <View style={styles.emptyState}>
      <Icon name="search-outline" size={80} color="#ddd" />
      <Text style={styles.emptyStateTitle}>No results found</Text>
      <Text style={styles.emptyStateText}>
        Try adjusting your search or filter to find what you're looking for
      </Text>
      <TouchableOpacity
        style={styles.clearFiltersButton}
        onPress={clearFilters}
      >
        <Text style={styles.clearFiltersText}>Clear All Filters</Text>
      </TouchableOpacity>
    </View>
  ), [clearFilters]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* Search Header */}
      <View style={styles.header}>
        <View style={styles.searchContainer}>
          <Icon name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search restaurants, dishes, or cuisines..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={handleSearch}
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Icon name="filter" size={24} color="#FF6B6B" />
          {(filters.category || filters.minRating > 0 || filters.deliveryTime || filters.priceRange) && (
            <View style={styles.filterBadge} />
          )}
        </TouchableOpacity>
      </View>

      {/* Filters Panel */}
      {showFilters && (
        <View style={styles.filtersPanel}>
          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Category</Text>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={categories}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.filterChip,
                    filters.category === item.id && styles.filterChipActive,
                  ]}
                  onPress={() => handleFilterChange('category', item.id)}
                >
                  <Text style={[
                    styles.filterChipText,
                    filters.category === item.id && styles.filterChipTextActive,
                  ]}>
                    {item.name}
                  </Text>
                </TouchableOpacity>
              )}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.filterChipsContainer}
            />
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Minimum Rating</Text>
            <View style={styles.ratingFilter}>
              {[0, 3, 4, 4.5].map(rating => (
                <TouchableOpacity
                  key={rating}
                  style={[
                    styles.ratingChip,
                    filters.minRating === rating && styles.ratingChipActive,
                  ]}
                  onPress={() => handleFilterChange('minRating', rating)}
                >
                  <Icon name="star" size={16} color={filters.minRating === rating ? '#fff' : '#FFD700'} />
                  <Text style={[
                    styles.ratingChipText,
                    filters.minRating === rating && styles.ratingChipTextActive,
                  ]}>
                    {rating === 0 ? 'Any' : `${rating}+`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Delivery Time</Text>
            <View style={styles.deliveryFilter}>
              {deliveryTimes.map(time => (
                <TouchableOpacity
                  key={time.id}
                  style={[
                    styles.deliveryChip,
                    filters.deliveryTime === time.value && styles.deliveryChipActive,
                  ]}
                  onPress={() => handleFilterChange('deliveryTime', time.value)}
                >
                  <Text style={[
                    styles.deliveryChipText,
                    filters.deliveryTime === time.value && styles.deliveryChipTextActive,
                  ]}>
                    {time.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.filterSection}>
            <Text style={styles.filterSectionTitle}>Price Range</Text>
            <View style={styles.priceFilter}>
              {priceRanges.map(range => (
                <TouchableOpacity
                  key={range.id}
                  style={[
                    styles.priceChip,
                    filters.priceRange === range.id && styles.priceChipActive,
                  ]}
                  onPress={() => handleFilterChange('priceRange', range.id)}
                >
                  <Text style={[
                    styles.priceChipText,
                    filters.priceRange === range.id && styles.priceChipTextActive,
                  ]}>
                    {range.name}
                  </Text>
                  {range.description && (
                    <Text style={[
                      styles.priceChipDescription,
                      filters.priceRange === range.id && styles.priceChipDescriptionActive,
                    ]}>
                      {range.description}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.filterActions}>
            <TouchableOpacity
              style={styles.clearFiltersBtn}
              onPress={clearFilters}
            >
              <Text style={styles.clearFiltersBtnText}>Clear All</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.applyFiltersBtn}
              onPress={() => setShowFilters(false)}
            >
              <Text style={styles.applyFiltersBtnText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Results */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsTitle}>
          {searchResults.length} {searchResults.length === 1 ? 'Restaurant' : 'Restaurants'} Found
        </Text>
        {isSearching && <ActivityIndicator size="small" color="#FF6B6B" />}
      </View>

      <FlatList
        data={searchResults}
        renderItem={renderRestaurantItem}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.resultsList}
        ListEmptyComponent={renderEmptyState}
        keyboardShouldPersistTaps="handled"
      />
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
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    borderRadius: 25,
    paddingHorizontal: 15,
    marginRight: 10,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    height: 50,
    fontSize: 16,
    color: '#333',
  },
  filterButton: {
    padding: 10,
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3B30',
  },
  filtersPanel: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterSection: {
    marginBottom: 20,
  },
  filterSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  filterChipsContainer: {
    gap: 10,
  },
  filterChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 10,
  },
  filterChipActive: {
    backgroundColor: '#FF6B6B',
  },
  filterChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  filterChipTextActive: {
    color: '#fff',
  },
  ratingFilter: {
    flexDirection: 'row',
    gap: 10,
  },
  ratingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    gap: 5,
  },
  ratingChipActive: {
    backgroundColor: '#FF6B6B',
  },
  ratingChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  ratingChipTextActive: {
    color: '#fff',
  },
  deliveryFilter: {
    flexDirection: 'row',
    gap: 10,
  },
  deliveryChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  deliveryChipActive: {
    backgroundColor: '#FF6B6B',
  },
  deliveryChipText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  deliveryChipTextActive: {
    color: '#fff',
  },
  priceFilter: {
    flexDirection: 'row',
    gap: 10,
  },
  priceChip: {
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    minWidth: 60,
  },
  priceChipActive: {
    backgroundColor: '#FF6B6B',
  },
  priceChipText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  priceChipTextActive: {
    color: '#fff',
  },
  priceChipDescription: {
    fontSize: 10,
    color: '#999',
    marginTop: 2,
  },
  priceChipDescriptionActive: {
    color: '#fff',
  },
  filterActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  clearFiltersBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#FF6B6B',
  },
  clearFiltersBtnText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
  },
  applyFiltersBtn: {
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
    backgroundColor: '#FF6B6B',
  },
  applyFiltersBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  resultsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  resultsList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  restaurantCard: {
    backgroundColor: '#fff',
    borderRadius: 15,
    marginTop: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    overflow: 'hidden',
  },
  restaurantImage: {
    width: '100%',
    height: 150,
  },
  restaurantInfo: {
    padding: 15,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  restaurantDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 5,
  },
  rating: {
    fontSize: 14,
    color: '#666',
  },
  restaurantDescription: {
    fontSize: 14,
    color: '#888',
    lineHeight: 20,
    marginBottom: 10,
  },
  priceRange: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
    marginTop: 50,
  },
  emptyStateTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
    lineHeight: 24,
  },
  clearFiltersButton: {
    backgroundColor: '#FF6B6B',
    paddingHorizontal: 30,
    paddingVertical: 15,
    borderRadius: 25,
  },
  clearFiltersText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default SearchScreen;