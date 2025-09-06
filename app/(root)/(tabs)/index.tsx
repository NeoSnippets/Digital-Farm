"use client"

import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Modal,
} from "react-native"
import { useEffect, useState } from "react"
import { useLocalSearchParams } from "expo-router"
import { s } from "../../styles" // Import global styles
import { SafeAreaView } from "react-native-safe-area-context"
import images from "@/constants/images"
import icons from "@/constants/icons"
import Search from "@/components/Search"
import { Card, FeacherCard } from "@/components/Card"
import Filter from "@/components/Filter"
import { useGlobalContext } from "@/lib/global-provider"
import { getLatestProperties, getProperties } from "@/lib/appwrite"
import { useAppwrite } from "@/lib/useAppwrite"
import NoResults from "@/components/NoResult"
import { useRouter } from "expo-router"

const index = () => {
  const router = useRouter()
  const [showLoginPopup, setShowLoginPopup] = useState(false)

  const { user } = useGlobalContext()

  const params = useLocalSearchParams<{ query?: string; filter?: string }>()

  const { data: latestProperties, loading: latestPropertiesLoading } = useAppwrite({
    fn: getLatestProperties,
  })

  const {
    data: properties,
    refetch,
    loading,
  } = useAppwrite({
    fn: getProperties,
    params: {
      filter: params.filter!,
      query: params.query!,
      limit: 6,
    },
    skip: true,
  })

  useEffect(() => {
    refetch({
      filter: params.filter!,
      query: params.query!,
      limit: 6,
    })
  }, [params.filter, params.query])

  useEffect(() => {
  // Run every 2 minutes (120,000 ms)
  const interval = setInterval(() => {
    if (!user) {
      setShowLoginPopup(true)
    }
  }, 12000) // 2 minutes in ms

  // Cleanup when component unmounts or user changes
  return () => clearInterval(interval)
}, [user])


  const handleCardPress = (id: string) => router.push(`/property/${id}`)
  const handleAiPress = () => {}

  const handleLoginPress = () => {
    setShowLoginPopup(false)
    router.push("../sign-up") // Navigate to login page
  }

  const handleClosePopup = () => {
    setShowLoginPopup(false)
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={properties}
        renderItem={({ item }) => <Card item={item} onPress={() => handleCardPress(item.$id)} />}
        keyExtractor={(item, index) => item.$id?.toString() || index.toString()}
        numColumns={2}
        contentContainerStyle={{ paddingBottom: 0 }}
        columnWrapperStyle={{ justifyContent: "space-between", gap: 20 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          loading ? <ActivityIndicator size="large" color="#3b82f6" style={{ marginTop: 20 }} /> : <NoResults />
        }
        ListHeaderComponent={
          <>
            <View style={{ padding: 1 }}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 10 }}>
                  <Image source={{ uri: user?.avatar }} style={styles.image} />

                  <View
                    style={{
                      flexDirection: "column",
                      alignItems: "start",
                      justifyContent: "space-between",
                      marginTop: 10,
                    }}
                  >
                    <Text style={{ fontFamily: "Rubik-SemiBold", color: s.black[100], fontSize: 12 }}>
                      Good Morning
                    </Text>
                    <Text style={{ fontFamily: "Rubik-SemiBold", color: s.black[300], fontSize: 18 }}>
                      {user?.name ?? "Guest"}
                    </Text>
                  </View>
                </View>
                <Image source={icons.bell} style={{ width: 20, height: 20 }}></Image>
                <TouchableOpacity onPress={() => router.push("../home")}>
                  <View>
                    <Image source={images.aiImage} style={{ width: 50, height: 50 }}></Image>
                    <Text
                      style={{
                        alignItems: "center",
                        position: "absolute",
                        top: 6,
                        right: 8,
                        fontFamily: "Rubik-SemiBold",
                        fontSize: 25,
                        color: "#000000",
                      }}
                    >
                      AI{" "}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
            <ScrollView>
              <Search />

              <View style={{ marginTop: 12 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ fontFamily: "Rubik-Bold", fontSize: 16 }}>Feactured</Text>
                  <TouchableOpacity>
                    <Text style={{ color: s.primary[300], fontFamily: "Rubik-Bold", fontSize: 13 }}> See All</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {latestPropertiesLoading ? (
                <ActivityIndicator size="large" color="#3b82f6" />
              ) : !latestProperties || latestProperties.length === 0 ? (
                <NoResults />
              ) : (
                <FlatList
                  data={latestProperties}
                  renderItem={({ item }) => <FeacherCard item={item} onPress={() => handleCardPress(item.$id)} />}
                  keyExtractor={(item, index) => item.$id?.toString() || index.toString()}
                  horizontal
                  bounces={false}
                  showsHorizontalScrollIndicator={false}
                />
              )}

              <View style={{ marginTop: 20 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <Text style={{ fontFamily: "Rubik-Bold", fontSize: 16 }}>Our Recomondetion</Text>
                  <TouchableOpacity>
                    <Text style={{ color: s.primary[300], fontFamily: "Rubik-Bold", fontSize: 13 }}> See All</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Filter />
            </ScrollView>
          </>
        }
      />

      <Modal visible={showLoginPopup} transparent={true} animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.loginPopup}>
            <TouchableOpacity style={styles.closeButton} onPress={handleClosePopup}>
              <Text style={styles.closeButtonText}>×</Text>
            </TouchableOpacity>

            <Text style={styles.loginText}>Pres log in button</Text>

            <TouchableOpacity style={styles.loginButton} onPress={handleLoginPress}>
              <Text style={styles.loginButtonText}>Log in</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white", // Equivalent to bg-white
    height: "100%", // Equivalent to h-full
    padding: 15,
    paddingBottom: 15,
    position: "relative",
  },
  contain: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  image: {
    width: "45", // Fill the width of its container
    height: "45", // Fixed height for the image
    borderRadius: 9999,
  },
  animation: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#222",
  },
  line: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  border: {
    width: "100%",
    height: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#B9D4FA",
    borderWidth: 0.3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  loginPopup: {
    backgroundColor: "white",
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    alignItems: "center",
    position: "relative",
  },
  closeButton: {
    position: "absolute",
    top: 15,
    right: 20,
    width: 30,
    height: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#666",
  },
  loginText: {
    fontFamily: 'Rubik-Bold', fontSize: 16,
    
    color: "#000",
    marginBottom: 20,
    marginTop: 10,
  },
  loginButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 25,
  },
  loginButtonText: {
    color: "white",
    fontSize: 16,
    fontFamily: 'Rubik-Bold',
    fontWeight: "600",
  },
})

export default index
