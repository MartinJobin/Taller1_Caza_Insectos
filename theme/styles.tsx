import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

  
 
  authContainer: {
    flex: 1,
    backgroundColor: '#0a3d62',
    paddingHorizontal: 25,
  },
  authBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0a3d62',
  },
  authHeader: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  authTitle: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#f6b93b',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 10,
    letterSpacing: 2,
  },
  authSubtitle: {
    fontSize: 18,
    color: '#4cd137',
    marginTop: 10,
    fontWeight: '600',
  },
  authCard: {
    backgroundColor: 'rgba(30, 55, 153, 0.85)',
    borderRadius: 20,
    padding: 25,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    borderWidth: 2,
    borderColor: '#f6b93b',
  },
  authInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#4cd137',
  },
  authButton: {
    backgroundColor: '#e55039',
    borderRadius: 15,
    paddingVertical: 15,
    marginTop: 10,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    borderWidth: 2,
    borderColor: '#ff9f43',
  },
  authButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1,
  },
  authLink: {
    color: '#4cd137',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 25,
    textDecorationLine: 'underline',
    letterSpacing: 0.5,
  },
  authIcon: {
    position: 'absolute',
    right: 15,
    top: 15,
  },
  insectDecoration: {
    position: 'absolute',
    width: 100,
    height: 100,
    opacity: 0.3,
  },

  root: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
    backgroundColor: '#0a3d62',
  },
  texts: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 30,
    color: '#f6b93b',
  },
  inputs: {
    marginBottom: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 10,
  },
  buttons: {
    marginTop: 20,
    paddingVertical: 10,
    backgroundColor: '#e55039',
  },
  textRedirect: {
    textAlign: 'center',
    marginTop: 20,
    color: '#4cd137',
    fontSize: 16,
  },
});