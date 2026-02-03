import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

  root: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#F5F5F5',
    padding: 20,
  },
  inputs: {
    width: '90%',
    marginVertical: 8,
    backgroundColor: '#FFFFFF',
  },
  texts: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  buttons: {
    width: '90%',
    marginTop: 10,
    paddingVertical: 5,
    backgroundColor: '#4CAF50',
  },
  textRedirect: {
    marginTop: 20,
    fontSize: 15,
    color: "#1976D2",
    fontWeight: "bold"
  },
});